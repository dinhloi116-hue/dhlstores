import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { getClientLanguage } from "@/lib/i18n";
import { dhlSportsLogo } from "@/lib/dhlSportsLogo";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Consent } from "./StorePolicies";
import { ShopContacts } from "./ShopContacts";
import { beginOAuth, hasPortal, type AccountMode } from "@/const";

const field="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 aria-invalid:border-rose-600";
const label="block space-y-1.5 text-sm font-semibold text-slate-800";
const action="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#075ec4] px-4 py-3 text-base font-bold text-white hover:bg-[#064da0] disabled:opacity-60";
type GoogleApi={initialize:(options:{client_id:string;nonce:string;callback:(data:{credential:string})=>void})=>void;
  renderButton:(node:HTMLElement,options:Record<string,string|number>)=>void};
let googleLoad:Promise<GoogleApi>|undefined;
function loadGoogle() {
  if (!googleLoad) googleLoad=new Promise<GoogleApi>((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="https://accounts.google.com/gsi/client";
    script.async=true;
    script.onload=()=>{
      const api=(window as Window & {google?:{accounts?:{id?:GoogleApi}}}).google?.accounts?.id;
      if(api) resolve(api); else reject();
    };
    script.onerror=()=>reject();
    document.head.appendChild(script);
  }).catch(error=>{googleLoad=undefined;throw error;});
  return googleLoad;
}

function PasswordField({title,vi,name,value,onChange,current=false,invalid=false}:{
  title:string;vi:boolean;name:string;value:string;onChange:(value:string)=>void;current?:boolean;invalid?:boolean;
}) {
  const [show,setShow]=useState(false);
  return <div className={label}>
    <label htmlFor={"account-"+name}>{title}</label>
    <div className="relative">
      <input className={field+" pr-12"} type={show?"text":"password"} id={"account-"+name} name={name} required
        autoComplete={current?"current-password":"new-password"} maxLength={128} aria-invalid={invalid}
        value={value} onChange={e=>onChange(e.target.value)}/>
      <button type="button" className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-slate-500 hover:text-blue-700"
        aria-label={(vi?(show?"Ẩn ":"Hiện "):(show?"Hide ":"Show "))+title.toLowerCase()} aria-pressed={show} onClick={()=>setShow(v=>!v)}>
        {show?<EyeOff className="size-5"/>:<Eye className="size-5"/>}
      </button>
    </div>
  </div>;
}

type View=AccountMode|"google";
type DialogState={mode:View;token?:string;message?:string};
export default function AccountDialog() {
  const [state,setState]=useState<DialogState|null>(null);
  useEffect(()=>{
    const open=(event:Event)=>{
      const requested=(event as CustomEvent).detail;
      setState(prev=>prev || {mode:["signin","signup","forgot","change"].includes(requested)?requested:"signin"});
    };
    window.addEventListener("dhl-review-account",open);
    const url=new URL(window.location.href);
    const booking=url.searchParams.get("auth");
    if (url.pathname==="/account" && url.hash.startsWith("#reset=")) {
      const token=url.hash.slice(7);
      window.history.replaceState(window.history.state,"","/account");
      setState({mode:"reset",token});
    } else if (url.pathname==="/account" && booking) {
      url.searchParams.delete("auth");
      window.history.replaceState(window.history.state,"",url.pathname+url.search+url.hash);
      if (booking==="return") {
        try {
          const target=sessionStorage.getItem("dhl-return");
          sessionStorage.removeItem("dhl-return");
          if(target && new URL(target,location.origin).origin===location.origin && target.startsWith("/") && !target.startsWith("//"))
            window.location.replace(target);
        } catch {}
      } else if (booking==="failed") setState({mode:"signin",message:getClientLanguage()==="vi"?"Không đăng nhập được qua cổng liên kết. Hãy thử lại.":"External sign-in failed. Try again."});
      else if (booking==="signin" || booking==="signup") setState({mode:booking});
    }
    return ()=>window.removeEventListener("dhl-review-account",open);
  },[]);
  if(!state) return null;
  return <AccountForm initial={state} close={()=>setState(null)}/>;
}

function AccountForm({initial,close}:{initial:DialogState;close:()=>void}) {
  const vi=getClientLanguage()==="vi";
  const t=(a:string,b:string)=>vi?a:b;
  const [mode,setMode]=useState<View>(initial.mode);
  const [identity,setIdentity]=useState("");
  const [nickname,setNickname]=useState("");
  const [address,setAddress]=useState("");
  const [name,setName]=useState("");
  const [secret,setSecret]=useState("");
  const [confirm,setConfirm]=useState("");
  const [current,setCurrent]=useState("");
  const [accepted,setAccepted]=useState(false);
  const [error,setError]=useState(initial.message||"");
  const [hint,setHint]=useState("");
  const [caps,setCaps]=useState(false);
  const [checking,setChecking]=useState(false);
  const formRef=useRef<HTMLDivElement>(null);
  const provider=useRef<HTMLDivElement>(null);
  const tab=mode==="signin"||mode==="signup";
  const signup=mode==="signup";
  const signin=mode==="signin";
  const reset=mode==="reset";
  const change=mode==="change";
  const creating=signup||reset||change;
  const config=trpc.auth.options.useQuery(undefined,{retry:1,staleTime:30000});
  const api=trpc.useUtils();
  const message=(reason:{message:string;data?:{code?:string}|null})=>{
    setChecking(false);
    if (reason.data?.code==="TOO_MANY_REQUESTS") return setError(t("Bạn thao tác quá nhanh. Thử lại sau 5 phút.","Too many attempts. Try again in 5 minutes."));
    if (!vi) return setError(reason.data?.code==="FORBIDDEN"?"Account unavailable. Contact the shop.":signin?"Check your email or username and password.":reset?"Check your link or request a new one.":"Please check your details or try again later.");
    const safe=reason.message.length<150 && /^(Email|Hãy|Tài khoản|Tên đăng|Liên kết|Mật khẩu|Google|Chưa tạo|Không thể|Tạm thời)/.test(reason.message);
    setError(safe?reason.message:"Chưa thực hiện được. Kiểm tra thông tin và thử lại.");
  };
  const finish=async(result:{user:{id:number};cartPending:boolean})=>{
    setChecking(true);
    try {
      const account=await api.auth.me.fetch(undefined,{staleTime:0});
      if (!account || account.id!==result.user.id) throw Error();
      await Promise.all([api.store.cart.invalidate(),api.store.myOrders.invalidate(),api.store.downloads.invalidate()]);
    } catch {
      setChecking(false);
      setError(t("Chưa xác nhận được phiên đăng nhập. Cho phép cookie của shop rồi tải lại trang.","Allow cookies for this site and reload to check your account."));
      return;
    }
    toast.success(change?t("Đã đổi mật khẩu","Password changed"):signup?t("Đã tạo tài khoản","Account created"):t("Đăng nhập thành công","Signed in"));
    if(result.cartPending) toast.warning(t("Chưa đồng bộ được giỏ hàng khách. Hãy kiểm tra lại giỏ.","Your guest cart could not sync. Please review your cart."));
    close();
  };
  const callbacks={onSuccess:finish,onError:message,gcTime:0,retry:false as const};
  const login=trpc.auth.login.useMutation(callbacks);
  const register=trpc.auth.register.useMutation(callbacks);
  const update=trpc.auth.changePassword.useMutation(callbacks);
  const google=trpc.auth.google.useMutation(callbacks);
  const start=trpc.auth.googleStart.useMutation({retry:false,gcTime:0});
  const forgot=trpc.auth.forgot.useMutation({gcTime:0,retry:false,onError:message,onSuccess:result=>{
    if (!result.available) {void config.refetch();return;}
    setHint(t("Nếu có tài khoản phù hợp, shop sẽ gửi link dùng một lần, có hiệu lực 15 phút. Hãy kiểm tra cả thư rác.","For an eligible account, a one-time link valid for 15 minutes will be sent. Check your spam folder too."));
  }});
  const resetPassword=trpc.auth.resetPassword.useMutation({gcTime:0,retry:false,onError:message,onSuccess:()=>{
    switchTo("signin");setHint(t("Mật khẩu đã được đặt lại. Hãy đăng nhập bằng mật khẩu mới.","Password reset. Sign in with your new password."));
  }});
  const busy=checking||[login,register,update,google,forgot,resetPassword].some(m=>m.isPending);
  function switchTo(next:View) {
    if (signin && identity.includes("@")) setAddress(identity);
    if (signup && address) setIdentity(address);
    setMode(next);setError("");setHint("");setAccepted(false);setSecret("");setConfirm("");setCurrent("");setCaps(false);
    formRef.current?.scrollTo(0,0);
  }
  const startGoogle=start.mutateAsync,authenticateGoogle=google.mutate;
  useEffect(()=>{
    if(mode!=="google" || !accepted || !config.data?.google) return;
    let live=true;
    const node=provider.current;
    Promise.all([loadGoogle(),startGoogle()]).then(([client,options])=>{
      if (!node || !live) return;
      client.initialize({client_id:options.clientId,nonce:options.nonce,callback:({credential})=>{
        if(live) authenticateGoogle({acceptedTerms:true,credential});
      }});
      node.replaceChildren();
      client.renderButton(node,{type:"standard",size:"large",theme:"outline",text:"continue_with",width:Math.min(node.clientWidth,360),locale:vi?"vi":"en"});
    }).catch(()=>{if(live) setError(vi?"Google chưa sẵn sàng. Hãy đăng nhập bằng email.":"Google is unavailable. Try email sign-in.");});
    return ()=>{live=false;node?.replaceChildren();};
  },[accepted,mode,config.data?.google,startGoogle,authenticateGoogle,vi]);
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");setHint("");
    if ((signup||mode==="forgot") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.trim()))
      return setError(t("Hãy nhập đúng địa chỉ email.","Enter a valid email address."));
    if (mode==="forgot") return forgot.mutate({email:address.trim()});
    if (signin) {
      if(!identity.trim()) return setError(t("Nhập email hoặc tên đăng nhập.","Enter your email or username."));
      login.mutate({username:identity.trim(),password:secret});return;
    }
    if (creating && secret.length<10) return setError(t("Mật khẩu cần ít nhất 10 ký tự.","Use at least 10 characters."));
    if (creating && secret!==confirm) return setError(t("Hai mật khẩu chưa khớp.","Passwords do not match."));
    if (change) return update.mutate({current,password:secret});
    if (reset) return resetPassword.mutate({token:initial.token||"",password:secret});
    if (signup && accepted) {
      if(nickname.trim()&&!/^[A-Za-z0-9_]{3,32}$/.test(nickname.trim()))return setError(t("Tên đăng nhập cần 3–32 chữ không dấu, số hoặc dấu gạch dưới.","Usernames use 3–32 letters, digits or underscores."));
      if(name.trim() && name.trim().length<2) return setError(t("Tên hiển thị cần ít nhất 2 ký tự.","Use at least two characters for your name."));
      register.mutate({email:address.trim(),username:nickname.trim()||undefined,name:name.trim()||undefined,password:secret,acceptedTerms:true});
    }
  }
  const title=signin?t("Đăng nhập","Sign in"):signup?t("Đăng ký","Register"):change?t("Đổi mật khẩu","Change password"):reset?t("Đặt lại mật khẩu","Reset password"):mode==="google"?t("Tiếp tục đăng nhập","Continue sign-in"):t("Quên mật khẩu","Forgot password");
  const submitTitle=signup?t("Tạo tài khoản","Create account"):mode==="forgot"?t("Gửi liên kết đặt lại","Send reset link"):reset||change?t("Lưu mật khẩu mới","Save new password"):title;
  const resetAvailable=mode!=="forgot"||config.data?.emailReset;
  const notice=<>
    {error&&<p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}
    {hint&&<p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{hint}</p>}
  </>;
  return <Dialog open onOpenChange={open=>{if(!open&&!busy) close();}}>
    <DialogContent showCloseButton={false} ref={formRef} aria-busy={busy} className="block max-h-[94dvh] max-w-[calc(100%-1.25rem)] overflow-y-auto overscroll-contain rounded-2xl border-0 bg-white p-0 text-slate-950 shadow-2xl sm:max-w-[450px]">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-2 sm:px-7">
        <img className="h-10 w-auto max-w-36 object-contain" alt="DHL Sports" src={dhlSportsLogo}/>
        <button type="button" disabled={busy} aria-label={t("Đóng","Close")} onClick={close} className="-mr-2 grid size-10 place-items-center rounded-full text-slate-700 hover:bg-slate-100"><X className="size-5"/></button>
      </div>
      <div className="space-y-4 px-5 pb-6 pt-4 sm:px-7">
        <DialogTitle className={tab?"sr-only":"text-xl font-bold"}>{title}</DialogTitle>
        <DialogDescription className="sr-only">{t("Tài khoản DHL Stores để xem đơn hàng và tải file đã mua.","Manage DHL Stores purchases and downloads.")}</DialogDescription>
        {tab && <div className="grid grid-cols-2 border-b border-slate-200">
          {(["signin","signup"] as const).map(key=><button type="button" key={key} disabled={busy} aria-pressed={mode===key}
            onClick={()=>{if(mode!==key)switchTo(key);}} className={"-mb-px border-b-[3px] pb-3 pt-1 text-lg font-bold "+(mode===key?"border-blue-700 text-blue-700":"border-transparent text-slate-500 hover:text-blue-700")}>
            {key==="signin"?t("Đăng nhập","Sign in"):t("Đăng ký","Register")}
          </button>)}
        </div>}
        {mode==="google" ? <>
          <p className="text-sm">{t("Lần đầu đăng nhập, shop sẽ tạo tài khoản để lưu đơn và file đã mua.","On your first visit, we create a shop account to save orders and downloads.")}</p>
          <Consent account checked={accepted} onChange={setAccepted} disabled={busy} vi={vi}/>
          {accepted && (config.data?.google?<div ref={provider} className="flex min-h-11 justify-center" />:<button className={action} onClick={beginOAuth}>{t("Tiếp tục","Continue")}</button>)}
          {notice}
        </> : !resetAvailable ? config.isLoading ? <p role="status">…</p> :
          <div className="space-y-3 text-sm leading-6">
            <p>{t("Shop chưa bật gửi link đặt lại qua email. Nếu còn đăng nhập trên thiết bị khác, vào Tài khoản và chọn Đổi mật khẩu.","Email resets are not available yet. If still signed in elsewhere, open your account and choose Change password.")}</p>
            <p>{t("Cần hỗ trợ tìm lại tài khoản? Nhắn shop qua Zalo hoặc WhatsApp. Đừng gửi mật khẩu hay mã OTP.","Need help? Contact us via Zalo or WhatsApp. Never share passwords or verification codes.")}</p>
            <ShopContacts message={t("Nhờ shop hỗ trợ tìm lại tài khoản DHL Stores.","I need help accessing my DHL Stores account.")}/>
          </div> :
          <form onSubmit={submit} className="space-y-4" onKeyUp={e=>setCaps(e.getModifierState("CapsLock"))} onChange={()=>setError("")}>
            {signin && <label className={label}><span>{t("Email hoặc tên đăng nhập","Email or username")}</span>
              <input className={field} name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={320} value={identity} onChange={e=>setIdentity(e.target.value)}/>
            </label>}
            {(signup||mode==="forgot") && <label className={label}><span>Email</span>
              <input className={field} type="email" name="email" inputMode="email" autoCapitalize="none" autoComplete={signup?"username":"email"} placeholder="email@example.com" required maxLength={320} value={address} onChange={e=>setAddress(e.target.value)}/>
            </label>}
            {change && <PasswordField name="current" current vi={vi} title={t("Mật khẩu hiện tại","Current password")} value={current} onChange={setCurrent}/>}
            {(signin||creating)&&<PasswordField name="password" vi={vi} title={change||reset?t("Mật khẩu mới","New password"):t("Mật khẩu","Password")} value={secret} current={signin} onChange={setSecret}/>}
            {creating && <>
              <p className={"-mt-2 flex items-center gap-1 text-xs "+(secret.length>=10?"text-emerald-700":"text-slate-500")}>{secret.length>=10&&<Check className="size-4"/>}{t("Ít nhất 10 ký tự","At least 10 characters")}</p>
              <PasswordField name="confirm" vi={vi} title={t("Nhập lại mật khẩu","Confirm password")} value={confirm} onChange={setConfirm} invalid={!!confirm&&confirm!==secret}/>
              {confirm && <p className={"-mt-2 text-xs "+(secret===confirm?"text-emerald-700":"text-rose-700")}>{secret===confirm?t("Mật khẩu trùng khớp","Passwords match"):t("Mật khẩu chưa khớp","Passwords do not match")}</p>}
            </>}
            {caps&&<p className="text-xs font-semibold text-amber-800">{t("Bạn đang bật Caps Lock.","Caps Lock is on.")}</p>}
            {signin && <div className="text-right"><button className="text-sm font-semibold text-blue-700 hover:underline" disabled={busy} type="button" onClick={()=>switchTo("forgot")}>{t("Quên mật khẩu?","Forgot password?")}</button></div>}
            {signup && <>
              <details className="text-sm text-slate-700">
                <summary className="cursor-pointer font-semibold">{t("Tên hiển thị và tên đăng nhập (tùy chọn)","Display name and username (optional)")}</summary>
                <div className="mt-3 space-y-3">
                  <label className={label}><span>{t("Tên hiển thị","Display name")}</span><input className={field} autoComplete="name" maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
                  <label className={label}><span>{t("Tên đăng nhập","Username")}</span><input className={field} autoComplete="off" maxLength={32} value={nickname} onChange={e=>setNickname(e.target.value)}/></label>
                </div>
              </details>
              <Consent account checked={accepted} onChange={setAccepted} disabled={busy} vi={vi}/>
            </>}
            {notice}
            <button type="submit" className={action} disabled={busy||(signup&&!accepted)||(mode==="forgot"&&!!hint)}>
              {busy ? <LoaderCircle className="size-5 animate-spin"/>:null}{busy?t("Đang xử lý…","Working…"):submitTitle}{!busy&&<ArrowRight className="size-4"/>}
            </button>
            {reset&&<button type="button" className="text-sm font-bold text-blue-700" onClick={()=>switchTo("forgot")}>{t("Yêu cầu liên kết mới","Request a new link")}</button>}
          </form>}
        {tab && (config.data?.google || (hasPortal&&config.data?.portal)) &&
          <button type="button" className="min-h-12 w-full rounded-lg border border-slate-300 text-sm font-bold hover:bg-slate-50" disabled={busy} onClick={()=>switchTo("google")}>
            {config.data?.google?t("Đăng nhập bằng Google","Sign in with Google"):t("Đăng nhập qua Manus","Sign in with Manus")}
          </button>}
        {tab ? <p className="text-center text-sm text-slate-600">
          {signin?t("Chưa có tài khoản?","New to the shop?"):t("Đã có tài khoản?","Have an account?")}{" "}
          <button disabled={busy} className="font-bold text-blue-700 hover:underline" type="button" onClick={()=>switchTo(signin?"signup":"signin")}>
            {signin?t("Đăng ký ngay","Register now"):t("Đăng nhập","Sign in")}
          </button>
        </p> : !change&&<button type="button" disabled={busy} onClick={()=>switchTo("signin")} className="mx-auto flex min-h-10 items-center justify-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft className="size-4"/>{t("Quay lại đăng nhập","Back to sign in")}</button>}
      </div>
    </DialogContent>
  </Dialog>;
}

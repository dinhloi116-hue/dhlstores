import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { getClientLanguage } from "@/lib/i18n";
import { dhlSportsLogo } from "@/lib/dhlSportsLogo";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Consent } from "./StorePolicies";
import { ShopContacts } from "./ShopContacts";
import type { AccountMode } from "@/const";

const field="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 aria-invalid:border-rose-600";
const label="block space-y-1.5 text-sm font-semibold text-slate-800";
const action="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#075ec4] px-4 py-3 text-base font-bold text-white hover:bg-[#064da0] disabled:opacity-60";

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

type DialogState={mode:AccountMode;token?:string;saveProductId?:number};
export default function AccountDialog() {
  const [state,setState]=useState<DialogState|null>(null);
  useEffect(()=>{
    const open=(event:Event)=>{
      const detail=(event as CustomEvent<DialogState>).detail;
      const mode=detail?.mode;
      setState(prev=>prev || {
        mode:["signin","signup","forgot","change"].includes(mode)?mode:"signin",
        saveProductId:detail?.saveProductId,
      });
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
      if (booking==="signin" || booking==="signup") setState({mode:booking});
    }
    return ()=>window.removeEventListener("dhl-review-account",open);
  },[]);
  if(!state) return null;
  return <AccountForm initial={state} close={()=>setState(null)}/>;
}

function AccountForm({initial,close}:{initial:DialogState;close:()=>void}) {
  const vi=getClientLanguage()==="vi";
  const t=(a:string,b:string)=>vi?a:b;
  const [mode,setMode]=useState<AccountMode>(initial.mode);
  const [identity,setIdentity]=useState("");
  const [address,setAddress]=useState("");
  const [secret,setSecret]=useState("");
  const [confirm,setConfirm]=useState("");
  const [current,setCurrent]=useState("");
  const [accepted,setAccepted]=useState(false);
  const [error,setError]=useState("");
  const [hint,setHint]=useState("");
  const [caps,setCaps]=useState(false);
  const [checking,setChecking]=useState(false);
  const formRef=useRef<HTMLDivElement>(null);
  const tab=mode==="signin"||mode==="signup";
  const signup=mode==="signup";
  const signin=mode==="signin";
  const reset=mode==="reset";
  const change=mode==="change";
  const creating=signup||reset||change;
  const config=trpc.auth.options.useQuery(undefined,{enabled:mode==="forgot",retry:1,staleTime:30000});
  const api=trpc.useUtils();
  const message=(reason:{message:string;data?:{code?:string}|null})=>{
    setChecking(false);
    if (reason.data?.code==="TOO_MANY_REQUESTS") return setError(t("Bạn thao tác quá nhanh. Thử lại sau 5 phút.","Too many attempts. Try again in 5 minutes."));
    if (!vi) return setError(reason.data?.code==="FORBIDDEN"?"Account unavailable. Contact the shop.":signin?"Check your email or username and password.":reset?"Check your link or request a new one.":"Please check your details or try again later.");
    const safe=reason.message.length<150 && /^(Email|Hãy|Tài khoản|Tên đăng|Liên kết|Mật khẩu|Chưa tạo|Không thể|Tạm thời)/.test(reason.message);
    setError(safe?reason.message:"Chưa thực hiện được. Kiểm tra thông tin và thử lại.");
  };
  const favorite=trpc.store.toggleFavorite.useMutation({retry:false});
  const finish=async(result:{user:{id:number};cartPending:boolean})=>{
    setChecking(true);
    try {
      const account=await api.auth.me.fetch(undefined,{staleTime:0});
      if (!account || account.id!==result.user.id) throw Error();
      await Promise.all([
        api.store.cart.invalidate(),api.store.myOrders.invalidate(),api.store.downloads.invalidate(),
        api.store.favorites.invalidate(),api.store.shippingAddresses.invalidate(),api.store.restockSubscriptions.invalidate(),
      ]);
    } catch {
      setChecking(false);
      setError(t("Chưa xác nhận được phiên đăng nhập. Cho phép cookie của shop rồi tải lại trang.","Allow cookies for this site and reload to check your account."));
      return;
    }
    toast.success(change?t("Đã đổi mật khẩu","Password changed"):signup?t("Đã tạo tài khoản","Account created"):t("Đăng nhập thành công","Signed in"));
    if(result.cartPending) toast.warning(t("Chưa đồng bộ được giỏ hàng khách. Hãy kiểm tra lại giỏ.","Your guest cart could not sync. Please review your cart."));
    const productId=initial.saveProductId;
    if (productId && (signin||signup)) {
      try {
        const saved=await api.store.favorites.fetch(undefined,{staleTime:0});
        if (!saved.some(row=>row.productId===productId)) {
          await favorite.mutateAsync({productId});
          await api.store.favorites.invalidate();
        }
        toast.success(t("Đã lưu vào mục Yêu thích","Saved to favorites"));
      } catch {
        toast.warning(t("Chưa lưu được sản phẩm. Hãy bấm Yêu thích lần nữa.","Could not save this product. Select Favorite again."));
      }
    }
    close();
  };
  const callbacks={onSuccess:finish,onError:message,gcTime:0,retry:false as const};
  const login=trpc.auth.login.useMutation(callbacks);
  const register=trpc.auth.register.useMutation(callbacks);
  const update=trpc.auth.changePassword.useMutation(callbacks);
  const forgot=trpc.auth.forgot.useMutation({gcTime:0,retry:false,onError:message,onSuccess:result=>{
    if (!result.available) {void config.refetch();return;}
    setHint(t("Nếu có tài khoản phù hợp, shop sẽ gửi link dùng một lần, có hiệu lực 15 phút. Hãy kiểm tra cả thư rác.","For an eligible account, a one-time link valid for 15 minutes will be sent. Check your spam folder too."));
  }});
  const resetPassword=trpc.auth.resetPassword.useMutation({gcTime:0,retry:false,onError:message,onSuccess:()=>{
    switchTo("signin");setHint(t("Mật khẩu đã được đặt lại. Hãy đăng nhập bằng mật khẩu mới.","Password reset. Sign in with your new password."));
  }});
  const busy=checking||[login,register,update,forgot,resetPassword].some(m=>m.isPending);
  function switchTo(next:AccountMode) {
    if (signin && identity.includes("@")) setAddress(identity);
    if (next==="signup" && (identity.includes("@") || identity.length>32)) setIdentity("");
    setMode(next);setError("");setHint("");setAccepted(false);setSecret("");setConfirm("");setCurrent("");setCaps(false);
    formRef.current?.scrollTo(0,0);
  }
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");setHint("");
    if (mode==="forgot" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.trim()))
      return setError(t("Hãy nhập đúng địa chỉ email.","Enter a valid email address."));
    if (mode==="forgot") return forgot.mutate({email:address.trim()});
    if (signin) {
      if(!identity.trim()) return setError(t("Nhập email hoặc tên đăng nhập.","Enter your email or username."));
      login.mutate({username:identity.trim(),password:secret});return;
    }
    if (creating && secret.length<10) return setError(t("Mật khẩu cần ít nhất 10 ký tự.","Use at least 10 characters."));
    if ((change||reset) && secret!==confirm) return setError(t("Hai mật khẩu chưa khớp.","Passwords do not match."));
    if (change) return update.mutate({current,password:secret});
    if (reset) return resetPassword.mutate({token:initial.token||"",password:secret});
    if (signup && accepted) {
      if(!/^[A-Za-z0-9_]{3,32}$/.test(identity.trim())) return setError(t("Tên đăng nhập cần 3–32 chữ không dấu, số hoặc dấu gạch dưới.","Usernames use 3–32 letters, digits or underscores."));
      register.mutate({username:identity.trim(),password:secret,acceptedTerms:true});
    }
  }
  const title=signin?t("Đăng nhập","Sign in"):signup?t("Đăng ký","Register"):change?t("Đổi mật khẩu","Change password"):reset?t("Đặt lại mật khẩu","Reset password"):t("Quên mật khẩu","Forgot password");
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
        {tab && <p className="text-sm leading-5 text-slate-600">{initial.saveProductId
          ? t("Đăng nhập hoặc đăng ký để lưu sản phẩm này vào mục Yêu thích.","Sign in or register to save this product to favorites.")
          : t("Lưu giỏ hàng, địa chỉ và sản phẩm yêu thích. Xem lại đơn hàng và tải file đã mua.","Save your cart, addresses and favorites. View your orders and download purchased files.")}</p>}
        {!resetAvailable ? config.isLoading ? <p role="status">…</p> :
          <div className="space-y-3 text-sm leading-6">
            <p>{t("Shop chưa bật gửi link đặt lại qua email. Hãy liên hệ shop và cho biết tên đăng nhập để được hỗ trợ.","Email resets are currently unavailable. Contact the shop with your username for help.")}</p>
            <p>{t("Đừng gửi mật khẩu hay mã OTP cho bất kỳ ai.","Need help? Contact us via Zalo or WhatsApp. Never share passwords or verification codes.")}</p>
            <ShopContacts message={t("Nhờ shop hỗ trợ tìm lại tài khoản DHL Stores.","I need help accessing my DHL Stores account.")}/>
          </div> :
          <form onSubmit={submit} className="space-y-4" onKeyUp={e=>setCaps(e.getModifierState("CapsLock"))} onChange={()=>setError("")}>
            {tab && <label className={label}>
              <span>{t("Tên đăng nhập","Username")}</span>
              <input className={field} name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                required maxLength={signup?32:320} value={identity} onChange={e=>setIdentity(e.target.value)}
                placeholder={signin?t("Tên đăng nhập hoặc email đã liên kết","Username or linked email"):"hoang_10"}/>
              {signup&&<span className="block text-xs font-normal text-slate-600">{t("3–32 ký tự gồm chữ không dấu, số hoặc dấu gạch dưới.","3–32 letters, numbers or underscores.")}</span>}
            </label>}
            {mode==="forgot" && <label className={label}><span>{t("Email đã liên kết","Linked email")}</span>
              <input className={field} type="email" name="email" inputMode="email" autoCapitalize="none" autoComplete="email" placeholder="email@example.com" required maxLength={320} value={address} onChange={e=>setAddress(e.target.value)}/>
            </label>}
            {change && <PasswordField name="current" current vi={vi} title={t("Mật khẩu hiện tại","Current password")} value={current} onChange={setCurrent}/>}
            {(signin||creating)&&<PasswordField key={mode} name="password" vi={vi} title={change||reset?t("Mật khẩu mới","New password"):t("Mật khẩu","Password")} value={secret} current={signin} onChange={setSecret}/>}
            {creating && <>
              <p className={"-mt-2 flex items-center gap-1 text-xs "+(secret.length>=10?"text-emerald-700":"text-slate-500")}>{secret.length>=10&&<Check className="size-4"/>}{t("Ít nhất 10 ký tự","At least 10 characters")}</p>
            </>}
            {(reset||change) && <>
              <PasswordField name="confirm" vi={vi} title={t("Nhập lại mật khẩu","Confirm password")} value={confirm} onChange={setConfirm} invalid={!!confirm&&confirm!==secret}/>
              {confirm && <p className={"-mt-2 text-xs "+(secret===confirm?"text-emerald-700":"text-rose-700")}>{secret===confirm?t("Mật khẩu trùng khớp","Passwords match"):t("Mật khẩu chưa khớp","Passwords do not match")}</p>}
            </>}
            {caps&&<p className="text-xs font-semibold text-amber-800">{t("Bạn đang bật Caps Lock.","Caps Lock is on.")}</p>}
            {signin && <div className="text-right"><button className="text-sm font-semibold text-blue-700 hover:underline" disabled={busy} type="button" onClick={()=>switchTo("forgot")}>{t("Quên mật khẩu?","Forgot password?")}</button></div>}
            {signup && <Consent account checked={accepted} onChange={setAccepted} disabled={busy} vi={vi}/>}
            {notice}
            <button type="submit" className={action} disabled={busy||(signup&&!accepted)||(mode==="forgot"&&!!hint)}>
              {busy ? <LoaderCircle className="size-5 animate-spin"/>:null}{busy?t("Đang xử lý…","Working…"):submitTitle}{!busy&&<ArrowRight className="size-4"/>}
            </button>
            {mode==="forgot"&&<div className="space-y-2 text-sm">
              <p>{t("Chưa liên kết email? Liên hệ shop để được hỗ trợ. Đừng gửi mật khẩu hay mã OTP.","No linked email? Contact us for help. Never send passwords or verification codes.")}</p>
              <ShopContacts message={t("Nhờ shop hỗ trợ tìm lại tài khoản DHL Stores.","I need help accessing my DHL Stores account.")}/>
            </div>}
            {reset&&<button type="button" className="text-sm font-bold text-blue-700" onClick={()=>switchTo("forgot")}>{t("Yêu cầu liên kết mới","Request a new link")}</button>}
          </form>}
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

// Pre-rendered watermarked pictures only. Map the known legacy 208x180
// thumbnails to their high-resolution gallery equivalents.
export const markedArt:Record<string,number>={
  "DHL-WC22-QAT-PATCH": 10,
  "DHL-WC26-PATCH": 36,
  "DHL-WC18-RUS-PATCH": 6,
  "DHL-WC14-BRA-PATCH": 6,
  "DHL-WC10-RSA-PATCH": 4,
  "DHL-WC06-GER-PATCH": 4,
  "DHL-WC02-KOR-JPN-PATCH": 2,
  "DHL-WC98-FRA-PATCH": 34,
  "DHL-WC94-USA-PATCH": 9,
  "DHL-VN-2627-PATCH": 6,
  "DHL-EU04-POR-PATCH": 2,
  "DHL-EU08-AUT-SUI-PATCH": 2,
  "DHL-BUNDESLIGA-MEISTER-PATCH": 25,
  "DHL-P-690001": 6
};
export const artPhotoDir="/previews/art-v2/";
export function markedPhoto(value:string) {
  const match=/^\/storage\/catalog\/art-previews\/([A-Z0-9-]+)-(\d{2})_[0-9a-f]{8}\.webp$/.exec(value);
  if(!match || +match[2]<1 || !(+match[2]<=markedArt[match[1]])) return value;
  return artPhotoDir+match[1]+"-"+match[2]+".webp";
}

// SKU-scoped editions. Only the private owner form receives actual download URLs.
export type Edition={name:string;slug:string;font:boolean;variants:{sku:string;name:string;fingerprint:string}[]};
const editions:Record<string,Edition>={
  "MANCITY-2627-CUP": {
    "slug": "font-so-ao-man-city-2026-27-cup-home-away",
    "name": "Manchester City Cup 2026–27",
    "font": true,
    "variants": [
      {
        "sku": "MANCITY-2627-CUP-HOME",
        "name": "Home Navy",
        "fingerprint": "78b3d5dc02c826e33b7e87f4432260aef476a76063eac45202163891777e181a"
      },
      {
        "sku": "MANCITY-2627-CUP-AWAY",
        "name": "Away Gold",
        "fingerprint": "eae3ed614946a66e79dc6cd3a5e2bc312481a6a2b2421c9c074acc6f6d24cc9b"
      }
    ]
  },
  "EPL-2327-FULL5": {
    "slug": "font-vector-epl-2023-2027-full-5-colors",
    "name": "Premier League 2023–27",
    "font": true,
    "variants": [
      {
        "sku": "EPL-2327-FULL5-BLACK",
        "name": "Black",
        "fingerprint": "cc877cc18a636ce113b2b79521d92dea65e025b003be100afe715204bce74427"
      },
      {
        "sku": "EPL-2327-FULL5-NAVY",
        "name": "Navy",
        "fingerprint": "8e5d59dbfa221be38c3cc1be2fdcd94ea8ec28dd27d3eb89be41a74785109868"
      },
      {
        "sku": "EPL-2327-FULL5-RED",
        "name": "Red",
        "fingerprint": "6f37b21eeba86588673e196f241dd2e902d84e552c9f64166fb7e561468eec24"
      },
      {
        "sku": "EPL-2327-FULL5-WHITE",
        "name": "White",
        "fingerprint": "09fa027fce1961461001ca95c63fb6592db4991a8b4e0c95246bbd4bf850d502"
      },
      {
        "sku": "EPL-2327-FULL5-YELLOW",
        "name": "Yellow",
        "fingerprint": "36d9c297ec9627055c7fdaf8856024a312af4289d8b681489fcefa397f094b57"
      }
    ]
  },
  "DHL-EPL-1723-FULL5": {
    "slug": "font-premier-league-2017-2023-5-mau",
    "name": "Premier League 2017–23",
    "font": true,
    "variants": [
      {
        "sku": "DHL-EPL-1723-FULL5-BLACK",
        "name": "Black",
        "fingerprint": "c29062788efe49d7d828fa0f15336c194b001c0b6868a9acb370a2b955d8e47e"
      },
      {
        "sku": "DHL-EPL-1723-FULL5-NAVY",
        "name": "Navy",
        "fingerprint": "bb826c6b5ac6cb76dc20375bf0a6e874231102bbdb8f969b9e71fbbba35f6300"
      },
      {
        "sku": "DHL-EPL-1723-FULL5-RED",
        "name": "Red",
        "fingerprint": "5fff0acc53be9b12cca514c27f1ec86ee72616c2a230f084dd712386eba13c85"
      },
      {
        "sku": "DHL-EPL-1723-FULL5-WHITE",
        "name": "White",
        "fingerprint": "4c0acd12a0d4146aab17bf05bbe294415227b12305db0b9efeb52e54481a0606"
      },
      {
        "sku": "DHL-EPL-1723-FULL5-YELLOW",
        "name": "Yellow",
        "fingerprint": "225b6a7bf497bf6906e08d73f0e28b68c269b71e11b2f907bc65885f995f73a8"
      }
    ]
  },
  "DHL-P-780001": {
    "slug": "font-premier-league-2007-2017-viet-hoa-nameset",
    "name": "Premier League 2007–17",
    "font": true,
    "variants": [
      {
        "sku": "DHL-EPL-0717-V31-NAVY",
        "name": "Navy",
        "fingerprint": "b6ca041c841a71dc1cadc2c34916d84d605a784f14c2964446283836501bb286"
      },
      {
        "sku": "DHL-EPL-0717-V31-BLACK",
        "name": "Black",
        "fingerprint": "a36a9452e2efd5984d470134f7d767aab560d2f6bcf2568774a880bb8c95a7ab"
      },
      {
        "sku": "DHL-EPL-0717-V31-WHITE",
        "name": "White",
        "fingerprint": "0c4952db65c1100384c8340c9fd97be23c6f4c16dcc4df9e27b9e38820cb35d2"
      }
    ]
  },
  "GERMANY-2627-LEGENDS": {
    "slug": "germany-legends-2026-27-8-mau-ten-so",
    "name": "Germany Legends 2026–27",
    "font": false,
    "variants": [
      {
        "sku": "GERMANY-2627-LEGENDS-NEUER",
        "name": "Neuer",
        "fingerprint": "ce1c7249a877c97f0d3bcab5bae8e54df5d1404d799dc99d16592df65e86bb93"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-BECKENBAUER",
        "name": "Beckenbauer",
        "fingerprint": "18948e72de31e940707f6abb1453b8afa66e5b9a7ee26fa46bebcd662ec09a1e"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-LINGOR",
        "name": "Lingor",
        "fingerprint": "45c3059f75b81378318d5f2d0fd23729a48437b1b2bb46783a97149751a3bee5"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-MATTHAUS",
        "name": "Matthäus",
        "fingerprint": "21826cfcd0c997aaa67b93f885f02a4c5b99892a1b5e3cbbeef5f38ec2b1bf01"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-MULLER",
        "name": "Müller",
        "fingerprint": "3c39d4aa965f3f4c71a501199e3659a0e49115dd578542dfd9a1d34b02e893bd"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-LAHM",
        "name": "Lahm",
        "fingerprint": "3718cbaeea0cd6eb4cc4cd68c31d103a5248e18ee1bc2bbb39241b350c2ad68c"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-KLINSMANN",
        "name": "Klinsmann",
        "fingerprint": "c40b48c39f2f5d2c9879b7234849a2f01e05636885ff8e7c6f75518f7b9c29be"
      },
      {
        "sku": "GERMANY-2627-LEGENDS-KROOS",
        "name": "Kroos",
        "fingerprint": "5f12b3a432ce85a29efb5ae86d386253554236dfef90e6f706904bebda7f55d7"
      }
    ]
  },
  "DHL-P-870001": {
    "slug": "ten-so-tuyen-duc-huyen-thoai-2026-2027-svg",
    "name": "Germany Legends 2026–27 · PNG",
    "font": false,
    "variants": [
      {
        "name": "Neuer",
        "sku": "DHL-P-870001-NEUER",
        "fingerprint": "e53c30ab15c1fd017b22e24b1c25bdc0753c6a0acdf237588a2aee1a6ee6c109"
      },
      {
        "name": "Beckenbauer",
        "sku": "DHL-P-870001-BECKENBAUER",
        "fingerprint": "6bd4f4849eadab8fda4564c23ba263a4c332f3bc432bb3eb48a2c9a0a0df954f"
      },
      {
        "name": "Lingor",
        "sku": "DHL-P-870001-LINGOR",
        "fingerprint": "94dd7f974539c5bca5ca5cc3bfe41063232720eece53f7761ce5665c6db2b57b"
      },
      {
        "name": "Matthäus",
        "sku": "DHL-P-870001-MATTHAUS",
        "fingerprint": "6fe6b5abe188d2b6b6393066f6a06145babd0e211101fc587a303aeba3444355"
      },
      {
        "name": "Müller",
        "sku": "DHL-P-870001-MULLER",
        "fingerprint": "232845ad3c4874a5538f9ebcca155eba513dae480fd7f6dc655898bf63d1c8e3"
      },
      {
        "name": "Lahm",
        "sku": "DHL-P-870001-LAHM",
        "fingerprint": "bcc8befa0c0c3f98e7fcade0642660682da9b49222eca5257bfeeef1c64c8d9a"
      },
      {
        "name": "Klinsmann",
        "sku": "DHL-P-870001-KLINSMANN",
        "fingerprint": "d364cfdbab55923e5d8e742500beb655ce4562e129ae467508f1d5b0d3c74765"
      },
      {
        "name": "Kroos",
        "sku": "DHL-P-870001-KROOS",
        "fingerprint": "c67e846673c4da71dc67a7d79b6e945ffed1b057b9c46c2644c6189bac74fe06"
      }
    ]
  }
};
export function edition(sku?:string|null): Edition | undefined {
  return sku && Object.hasOwn(editions,sku) ? editions[sku] : undefined;
}
export const colourFile=(sku?:string|null)=>edition(sku)?.font===true;

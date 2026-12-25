'use strict';
const active = process.env.SHOP_STACK === 'shops-v2';
const original = {qt:'https://quynh-tho-bio.onrender.com',md:'https://mini-decor-bio.onrender.com'};
const shops = active ? {qt:'https://quynh-tho-shop.onrender.com',md:'https://mini-decor-shop.onrender.com'} : original;

// Update built-in asset and product links in the public response only.
// The shared management database keeps its original identifiers and paths.
function publicProducts(shop,products) {
  if(!active) return products;
  const prefix=original[shop]+'/';
  return JSON.parse(JSON.stringify(products,(key,value)=>
    typeof value==='string' && value.startsWith(prefix) ? shops[shop]+value.slice(prefix.length-1) : value));
}
module.exports = {shops,active,publicProducts};

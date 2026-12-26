// Shared shopping and catalog, both storefronts
(function(byIdQt,handmadeUI){
'use strict';
if(window.commonStoreMounted)return;
const seed={"qt":{"products":[{"id":"kem-nhung","name":"Kẽm nhung loại 1 lông dày mịn – Bó 100 sợi và phụ kiện làm hoa","nameEn":"Chenille stems – 100 stems per bundle and flower-making supplies","category":"Phụ liệu","description":"Kẽm nhung 6 mm × 30 cm, 19.000đ/bó. Chọn trong 32 màu, mix ngẫu nhiên hoặc mix theo yêu cầu. Phụ kiện làm hoa bán riêng.","descriptionEn":"6 mm × 30 cm. Choose from 32 colors, a random mix or a custom mix. Accessories sold separately.","url":"https://quynh-tho-bio.onrender.com/kem-nhung-loai-1-100-soi.html","images":["https://quynh-tho-bio.onrender.com/assets/kem-nhung.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-1.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-2.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-3.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-4.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-5.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-6.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-7.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-8.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-9.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-10.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-11.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-12.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-13.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-14.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-15.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-16.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-17.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-18.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-19.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-20.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-21.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-22.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-23.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-24.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-25.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-26.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-27.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-28.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-29.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-30.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-31.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-32.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-33.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-34.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-35.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-36.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-37.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-38.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-39.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-40.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-41.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-42.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-43.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-44.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-45.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-46.webp","https://quynh-tho-bio.onrender.com/assets/kem-nhung-47.webp"],"variants":[{"id":"QT-kem-nhung-1","sku":"kemnhung-3.Xanh lá","model":"3. Xanh lá","size":"1 phần","modelEn":"3. Leaf green","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-43.webp"},{"id":"QT-kem-nhung-2","sku":"kemnhung-4.Xanh ngọc","model":"4. Xanh mint","size":"1 phần","modelEn":"4. Mint green","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-17.webp"},{"id":"QT-kem-nhung-3","sku":"kemnhung-5.Xanh rêu","model":"5. Xanh rêu","size":"1 phần","modelEn":"5. Moss green","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-42.webp"},{"id":"QT-kem-nhung-4","sku":"kemnhung-6.Xanh rêu nhạt","model":"6. Xanh rêu nhạt","size":"1 phần","modelEn":"6. Light moss green","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-18.webp"},{"id":"QT-kem-nhung-5","sku":"kemnhung-7.Xanh cây thông","model":"7. Xanh cây thông","size":"1 phần","modelEn":"7. Pine green","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-23.webp"},{"id":"QT-kem-nhung-6","sku":"kemnhung-8.Hồng vừa","model":"8. Hồng vừa","size":"1 phần","modelEn":"8. Medium pink","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-12.webp"},{"id":"QT-kem-nhung-7","sku":"kemnhung-9.Hồng đào phấn","model":"9. Hồng đào phấn","size":"1 phần","modelEn":"9. Peach pink","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-35.webp"},{"id":"QT-kem-nhung-8","sku":"kemnhung-10.Hồng Pastel","model":"10. Hồng Pastel","size":"1 phần","modelEn":"10. Pastel pink","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-22.webp"},{"id":"QT-kem-nhung-9","sku":"kemnhung-11.Hồng đậm","model":"11. Hồng đậm","size":"1 phần","modelEn":"11. Deep pink","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-33.webp"},{"id":"QT-kem-nhung-10","sku":"kemnhung-12.Hồng nhạt","model":"12. Hồng nhạt","size":"1 phần","modelEn":"12. Light pink","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-36.webp"},{"id":"QT-kem-nhung-11","sku":"kemnhung-13.Đỏ đô","model":"13. Đỏ đô","size":"1 phần","modelEn":"13. Burgundy","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-34.webp"},{"id":"QT-kem-nhung-12","sku":"kemnhung-14.Đỏ","model":"14. Đỏ","size":"1 phần","modelEn":"14. Red","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-20.webp"},{"id":"QT-kem-nhung-13","sku":"kemnhung-19.Nâu","model":"19. Nâu","size":"1 phần","modelEn":"19. Brown","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-40.webp"},{"id":"QT-kem-nhung-14","sku":"kemnhung-20.Nâu nhạt","model":"20. Nâu nhạt","size":"1 phần","modelEn":"20. Light brown","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-32.webp"},{"id":"QT-kem-nhung-15","sku":"kemnhung-21.Be sữa","model":"21. Be sữa","size":"1 phần","modelEn":"21. Milk beige","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-41.webp"},{"id":"QT-kem-nhung-16","sku":"kemnhung-22.Vàng","model":"22. Vàng","size":"1 phần","modelEn":"22. Yellow","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-29.webp"},{"id":"QT-kem-nhung-17","sku":"kemnhung-23.Vàng nghệ","model":"23. Vàng nghệ","size":"1 phần","modelEn":"23. Turmeric yellow","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-27.webp"},{"id":"QT-kem-nhung-18","sku":"kemnhung-24.Cam hướng dương","model":"24. Cam hướng dương","size":"1 phần","modelEn":"24. Sunflower orange","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-9.webp"},{"id":"QT-kem-nhung-19","sku":"kemnhung-25.Cam đậm","model":"25. Cam đậm","size":"1 phần","modelEn":"25. Deep orange","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-25.webp"},{"id":"QT-kem-nhung-20","sku":"kemnhung-26.Đen","model":"26. Đen","size":"1 phần","modelEn":"26. Black","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-13.webp"},{"id":"QT-kem-nhung-21","sku":"kemnhung-27.Xám","model":"27. Xám","size":"1 phần","modelEn":"27. Grey","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-8.webp"},{"id":"QT-kem-nhung-22","sku":"kemnhung-28.Trắng","model":"28. Trắng","size":"1 phần","modelEn":"28. White","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-19.webp"},{"id":"QT-kem-nhung-23","sku":"kemnhung-29.Xanh trời nhạt","model":"29. Xanh trời nhạt","size":"1 phần","modelEn":"29. Light sky blue","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-21.webp"},{"id":"QT-kem-nhung-24","sku":"kemnhung-30.Xanh trời","model":"30. Xanh trời","size":"1 phần","modelEn":"30. Sky blue","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-39.webp"},{"id":"QT-kem-nhung-25","sku":"kemnhung-31.Tím","model":"31. Tím","size":"1 phần","modelEn":"31. Purple","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-38.webp"},{"id":"QT-kem-nhung-26","sku":"kemnhung-32.Tím nhạt","model":"32. Tím nhạt","size":"1 phần","modelEn":"32. Lavender","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-26.webp"},{"id":"QT-kem-nhung-27","sku":"kemnhung-33.Tím hồng","model":"33. Tím hồng","size":"1 phần","modelEn":"33. Pink violet","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-11.webp"},{"id":"QT-kem-nhung-28","sku":"kemnhung-34.xanh coban","model":"34. Xanh coban","size":"1 phần","modelEn":"34. Cobalt blue","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-30.webp"},{"id":"QT-kem-nhung-29","sku":"kemnhung-35.xanh ngọc","model":"35. Xanh ngọc","size":"1 phần","modelEn":"35. Turquoise","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-15.webp"},{"id":"QT-kem-nhung-30","sku":"kemnhung-35. Tím đậm","model":"35. Tím đậm","size":"1 phần","modelEn":"35. Deep purple","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-44.webp"},{"id":"QT-kem-nhung-31","sku":"kemnhung-36.vàng nhạt","model":"36. Vàng nhạt","size":"1 phần","modelEn":"36. Pale yellow","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-37.webp"},{"id":"QT-kem-nhung-32","sku":"kemnhung-37.Nâu trà sữa","model":"37. Nâu trà sữa","size":"1 phần","modelEn":"37. Milk tea brown","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-10.webp"},{"id":"QT-kem-nhung-33","sku":"kemnhung-100 sợi mixngẫunhiên","model":"100 sợi mix ngẫu nhiên","size":"1 phần","modelEn":"Random mix, 100 stems","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-14.webp"},{"id":"QT-kem-nhung-34","sku":"kemnhung-100 sợi mix yêu cầu","model":"100 sợi mix theo yêu cầu","size":"1 phần","modelEn":"Custom mix, 100 stems","sizeEn":"1 unit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung.webp"},{"id":"QT-kem-nhung-35","sku":"kemnhung-10 keo nến","model":"Keo nến (xác nhận số cây với shop)","size":"1 phần","modelEn":"Glue sticks (confirm pack size with shop)","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-24.webp"},{"id":"QT-kem-nhung-36","sku":"kemnhung-Đồ phun keo","model":"Súng bắn keo","size":"1 phần","modelEn":"Glue gun","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-31.webp"},{"id":"QT-kem-nhung-37","sku":"kemnhung-30 que kẽm 30cm","model":"30 que kẽm 30cm","size":"1 phần","modelEn":"30 stem wires, 30 cm","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-28.webp"},{"id":"QT-kem-nhung-38","sku":"kemnhung-30 que kẽm 40cm","model":"30 que kẽm 40cm","size":"1 phần","modelEn":"30 stem wires, 40 cm","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-28.webp"},{"id":"QT-kem-nhung-39","sku":"kemnhung-3 băng cuốn nâu","model":"3 băng cuốn nâu","size":"1 phần","modelEn":"3 brown floral tapes","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-45.webp"},{"id":"QT-kem-nhung-40","sku":"kemnhung-3 băng cuốn xanh đậm","model":"3 băng cuốn xanh đậm","size":"1 phần","modelEn":"3 dark green floral tapes","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-46.webp"},{"id":"QT-kem-nhung-41","sku":"kemnhung-3 băng cuốn xanh lá","model":"3 băng cuốn xanh lá","size":"1 phần","modelEn":"3 green floral tapes","sizeEn":"1 unit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/kem-nhung-47.webp"}]},{"id":"nhuy-hoa","name":"Nhụy hoa thạch cao 1 mm – Bó khoảng 400 sợi","nameEn":"1 mm plaster flower stamens – Approx. 400 strands","category":"Phụ liệu","description":"15.000đ/bó một màu. Chọn 1 trong 13 màu. Mỗi sợi chỉ bông dài khoảng 5 cm, hai đầu nhụy thạch cao đường kính khoảng 1 mm.","descriptionEn":"Choose one of 13 colors per bundle. Each cotton thread is about 5 cm long with a 1 mm plaster tip at each end.","url":"https://quynh-tho-bio.onrender.com/nhuy-hoa-thach-cao-1mm.html","images":["https://quynh-tho-bio.onrender.com/assets/nhuy-hoa.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-1.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-2.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-3.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-4.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-5.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-6.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-7.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-8.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-9.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-10.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-11.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-12.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-13.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-14.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-15.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-16.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-17.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-18.webp","https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-19.webp"],"variants":[{"id":"QT-nhuy-hoa-1","sku":"MIU-NHUY-1MM-400S-TR","model":"Trắng","size":"1 bó","modelEn":"White","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-1.webp"},{"id":"QT-nhuy-hoa-2","sku":"MIU-NHUY-1MM-400S-TK","model":"Trắng kem","size":"1 bó","modelEn":"Cream white","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-2.webp"},{"id":"QT-nhuy-hoa-3","sku":"MIU-NHUY-1MM-400S-HHQ","model":"Hồng Hàn Quốc","size":"1 bó","modelEn":"Korean pink","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-3.webp"},{"id":"QT-nhuy-hoa-4","sku":"MIU-NHUY-1MM-400S-HD","model":"Hồng đậm","size":"1 bó","modelEn":"Deep pink","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-4.webp"},{"id":"QT-nhuy-hoa-5","sku":"MIU-NHUY-1MM-400S-TN","model":"Trắng ngà","size":"1 bó","modelEn":"Ivory","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-5.webp"},{"id":"QT-nhuy-hoa-6","sku":"MIU-NHUY-1MM-400S-TIM","model":"Tím nhạt","size":"1 bó","modelEn":"Lilac","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-6.webp"},{"id":"QT-nhuy-hoa-7","sku":"MIU-NHUY-1MM-400S-V","model":"Vàng","size":"1 bó","modelEn":"Yellow","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-7.webp"},{"id":"QT-nhuy-hoa-8","sku":"MIU-NHUY-1MM-400S-DO","model":"Đỏ tươi","size":"1 bó","modelEn":"Bright red","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-8.webp"},{"id":"QT-nhuy-hoa-9","sku":"MIU-NHUY-1MM-400S-HN","model":"Hồng nhạt","size":"1 bó","modelEn":"Light pink","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-9.webp"},{"id":"QT-nhuy-hoa-10","sku":"MIU-NHUY-1MM-400S-VN","model":"Vàng nhạt","size":"1 bó","modelEn":"Pale yellow","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-10.webp"},{"id":"QT-nhuy-hoa-11","sku":"MIU-NHUY-1MM-400S-XLAM","model":"Xanh lam nhạt","size":"1 bó","modelEn":"Light blue","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-11.webp"},{"id":"QT-nhuy-hoa-12","sku":"MIU-NHUY-1MM-400S-XLA","model":"Xanh lá nhạt","size":"1 bó","modelEn":"Light green","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-12.webp"},{"id":"QT-nhuy-hoa-13","sku":"MIU-NHUY-1MM-400S-CAM","model":"Cam","size":"1 bó","modelEn":"Orange","sizeEn":"1 bundle","price":15000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/nhuy-hoa-13.webp"}]},{"id":"da-lan-huong","name":"Chậu hoa dạ lan hương kẽm nhung handmade 33 bông","nameEn":"Handmade Chenille Hyacinth Flower Pot – 33 Blossoms","category":"Hoa kẽm nhung","description":"Chậu hoa tiên ông handmade gồm 33 bông nhỏ, 5 lá xanh, nhụy vàng và chậu gốm phủ rêu. Có 5 màu, chọn set nguyên liệu DIY hoặc thành phẩm làm sẵn.","descriptionEn":"A decorative ceramic pot with 33 chenille hyacinth blossoms and five green leaves. Five colors, DIY or ready-made.","url":"https://quynh-tho-bio.onrender.com/chau-hoa-da-lan-huong-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/da-lan-huong.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-1.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-2.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-3.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-4.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-5.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-6.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-7.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-8.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-9.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-10.webp","https://quynh-tho-bio.onrender.com/assets/da-lan-huong-11.webp"],"variants":[{"id":"QT-da-lan-huong-1","sku":"TH-DLH33-Hồng chuyển sắc-Set nguyên liệu","model":"Hồng chuyển sắc","size":"Set nguyên liệu DIY","modelEn":"Pink ombré","sizeEn":"DIY kit","price":89000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong.webp"},{"id":"QT-da-lan-huong-2","sku":"TH-DLH33-Hồng chuyển sắc-Làm sẵn","model":"Hồng chuyển sắc","size":"Làm sẵn","modelEn":"Pink ombré","sizeEn":"Ready-made","price":119000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong.webp"},{"id":"QT-da-lan-huong-3","sku":"TH-DLH33-Tím Lavender-Set nguyên liệu","model":"Tím Lavender","size":"Set nguyên liệu DIY","modelEn":"Lavender","sizeEn":"DIY kit","price":89000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-1.webp"},{"id":"QT-da-lan-huong-4","sku":"TH-DLH33-Tím Lavender-Làm sẵn","model":"Tím Lavender","size":"Làm sẵn","modelEn":"Lavender","sizeEn":"Ready-made","price":119000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-1.webp"},{"id":"QT-da-lan-huong-5","sku":"TH-DLH33-Xanh Baby-Set nguyên liệu","model":"Xanh Baby","size":"Set nguyên liệu DIY","modelEn":"Baby blue","sizeEn":"DIY kit","price":89000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-2.webp"},{"id":"QT-da-lan-huong-6","sku":"TH-DLH33-Xanh Baby-Làm sẵn","model":"Xanh Baby","size":"Làm sẵn","modelEn":"Baby blue","sizeEn":"Ready-made","price":119000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-2.webp"},{"id":"QT-da-lan-huong-7","sku":"TH-DLH33-Vàng Kem-Set nguyên liệu","model":"Vàng Kem","size":"Set nguyên liệu DIY","modelEn":"Cream yellow","sizeEn":"DIY kit","price":89000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-3.webp"},{"id":"QT-da-lan-huong-8","sku":"TH-DLH33-Vàng Kem-Làm sẵn","model":"Vàng Kem","size":"Làm sẵn","modelEn":"Cream yellow","sizeEn":"Ready-made","price":119000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-3.webp"},{"id":"QT-da-lan-huong-9","sku":"TH-DLH33-Đỏ Hồng-Set nguyên liệu","model":"Đỏ Hồng","size":"Set nguyên liệu DIY","modelEn":"Red pink","sizeEn":"DIY kit","price":89000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-4.webp"},{"id":"QT-da-lan-huong-10","sku":"TH-DLH33-Đỏ Hồng-Làm sẵn","model":"Đỏ Hồng","size":"Làm sẵn","modelEn":"Red pink","sizeEn":"Ready-made","price":119000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/da-lan-huong-4.webp"}]},{"id":"den-hoa-lan","name":"Đèn ngủ hoa lan kẽm nhung handmade – Quà tặng sinh nhật, 8/3, 20/10, 20/11, Valentine","nameEn":"Handmade chenille orchid night lamp – birthday, Women’s Day, Teachers’ Day and Valentine gifts","category":"Hoa kẽm nhung","description":"Đèn trang trí hình hoa lan kẽm nhung với ánh sáng LED, cành lá xanh và đế uốn tròn. Có 4 màu, chọn set nguyên liệu DIY hoặc thành phẩm làm sẵn.","descriptionEn":"Decorative orchid LED lamp. Four colors; DIY kit or finished lamp.","url":"https://quynh-tho-bio.onrender.com/den-ngu-hoa-lan-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/den-hoa-lan.webp","https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-1.webp","https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-2.webp","https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-3.webp","https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-4.webp","https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-kit.webp"],"variants":[{"id":"QT-den-hoa-lan-1","sku":"DHLAN-V-DIY","model":"Vàng","size":"Set nguyên liệu DIY","modelEn":"Yellow","sizeEn":"DIY kit","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-1.webp"},{"id":"QT-den-hoa-lan-2","sku":"DHLAN-V-LS","model":"Vàng","size":"Làm sẵn","modelEn":"Yellow","sizeEn":"Ready-made","price":139000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-1.webp"},{"id":"QT-den-hoa-lan-3","sku":"DHLAN-XD-DIY","model":"Xanh dương","size":"Set nguyên liệu DIY","modelEn":"Blue","sizeEn":"DIY kit","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-2.webp"},{"id":"QT-den-hoa-lan-4","sku":"DHLAN-XD-LS","model":"Xanh dương","size":"Làm sẵn","modelEn":"Blue","sizeEn":"Ready-made","price":139000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-2.webp"},{"id":"QT-den-hoa-lan-5","sku":"DHLAN-H-DIY","model":"Hồng","size":"Set nguyên liệu DIY","modelEn":"Pink","sizeEn":"DIY kit","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-3.webp"},{"id":"QT-den-hoa-lan-6","sku":"DHLAN-H-LS","model":"Hồng","size":"Làm sẵn","modelEn":"Pink","sizeEn":"Ready-made","price":139000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-3.webp"},{"id":"QT-den-hoa-lan-7","sku":"DHLAN-T-DIY","model":"Tím","size":"Set nguyên liệu DIY","modelEn":"Purple","sizeEn":"DIY kit","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-4.webp"},{"id":"QT-den-hoa-lan-8","sku":"DHLAN-T-LS","model":"Tím","size":"Làm sẵn","modelEn":"Purple","sizeEn":"Ready-made","price":139000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-hoa-lan-4.webp"}]},{"id":"den-huong-duong","name":"Đèn ngủ hoa hướng dương kẽm nhung handmade – Quà tặng sinh nhật, 8/3, 20/10, 20/11, Valentine","nameEn":"Handmade chenille sunflower night lamp – birthday, Women’s Day, Teachers’ Day and Valentine gifts","category":"Hoa kẽm nhung","description":"Đèn bàn cắm điện trang trí hình hoa hướng dương kẽm nhung, thân lá xanh và đế trang trí nấm nhỏ. Có 4 màu, chọn bộ nguyên liệu tự làm hoặc thành phẩm.","descriptionEn":"Plug-in decorative sunflower lamp. Four colors; DIY kit or finished lamp.","url":"https://quynh-tho-bio.onrender.com/den-ngu-hoa-huong-duong-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/den-huong-duong.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-1.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-2.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-3.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-4.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-5.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-6.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-7.webp","https://quynh-tho-bio.onrender.com/assets/den-huong-duong-kit.webp"],"variants":[{"id":"QT-den-huong-duong-1","sku":"DHHD-CAM-DIY","model":"Cam","size":"Set nguyên liệu DIY","modelEn":"Orange","sizeEn":"DIY kit","price":129000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-1.webp"},{"id":"QT-den-huong-duong-2","sku":"DHHD-CAM-LS","model":"Cam","size":"Làm sẵn","modelEn":"Orange","sizeEn":"Ready-made","price":249000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-1.webp"},{"id":"QT-den-huong-duong-3","sku":"DHHD-TIM-DIY","model":"Tím","size":"Set nguyên liệu DIY","modelEn":"Purple","sizeEn":"DIY kit","price":129000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-2.webp"},{"id":"QT-den-huong-duong-4","sku":"DHHD-TIM-LS","model":"Tím","size":"Làm sẵn","modelEn":"Purple","sizeEn":"Ready-made","price":249000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-2.webp"},{"id":"QT-den-huong-duong-5","sku":"DHHD-XD-DIY","model":"Xanh dương","size":"Set nguyên liệu DIY","modelEn":"Blue","sizeEn":"DIY kit","price":129000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-3.webp"},{"id":"QT-den-huong-duong-6","sku":"DHHD-XD-LS","model":"Xanh dương","size":"Làm sẵn","modelEn":"Blue","sizeEn":"Ready-made","price":249000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-3.webp"},{"id":"QT-den-huong-duong-7","sku":"DHHD-HONG-DIY","model":"Hồng","size":"Set nguyên liệu DIY","modelEn":"Pink","sizeEn":"DIY kit","price":129000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-4.webp"},{"id":"QT-den-huong-duong-8","sku":"DHHD-HONG-LS","model":"Hồng","size":"Làm sẵn","modelEn":"Pink","sizeEn":"Ready-made","price":249000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/den-huong-duong-4.webp"}]},{"id":"huong-duong","name":"Hoa hướng dương kẽm nhung handmade bông lớn cầm tay – 20/11, 20/10, 8/3, Valentine, sinh nhật","nameEn":"Handmade large chenille sunflower – Teachers’ Day, Women’s Day, Valentine & birthday","category":"Hoa kẽm nhung","description":"Hoa hướng dương bông lớn làm từ kẽm nhung, cánh xếp nhiều lớp, nhụy xanh cốm viền vàng, thân lá xanh. Mỗi bông làm sẵn kèm nơ voan và một tag lựa chọn. Không bán set nguyên liệu.","descriptionEn":"One ready-made large chenille sunflower with bow and greeting tag. Choose from five colors and six tags.","url":"https://quynh-tho-bio.onrender.com/hoa-huong-duong-kem-nhung-bong-lon.html","images":["https://quynh-tho-bio.onrender.com/assets/huong-duong.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-6.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-7.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-8.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-9.webp","https://quynh-tho-bio.onrender.com/assets/huong-duong-10.webp"],"variants":[{"id":"QT-huong-duong-1","sku":"HHD-HP-2011","model":"Hồng Phấn","size":"20/11","modelEn":"Blush pink","sizeEn":"20/11","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-2","sku":"HHD-HP-HBD","model":"Hồng Phấn","size":"Happy Birthday","modelEn":"Blush pink","sizeEn":"Happy Birthday","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-3","sku":"HHD-HP-2010","model":"Hồng Phấn","size":"20/10","modelEn":"Blush pink","sizeEn":"20/10","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-4","sku":"HHD-HP-0803","model":"Hồng Phấn","size":"8/3","modelEn":"Blush pink","sizeEn":"8/3","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-5","sku":"HHD-HP-VAL","model":"Hồng Phấn","size":"Valentine","modelEn":"Blush pink","sizeEn":"Valentine","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-6","sku":"HHD-HP-TY","model":"Hồng Phấn","size":"Thank You","modelEn":"Blush pink","sizeEn":"Thank You","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-1.webp"},{"id":"QT-huong-duong-7","sku":"HHD-VN-2011","model":"Vàng Nắng","size":"20/11","modelEn":"Sunshine yellow","sizeEn":"20/11","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-8","sku":"HHD-VN-HBD","model":"Vàng Nắng","size":"Happy Birthday","modelEn":"Sunshine yellow","sizeEn":"Happy Birthday","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-9","sku":"HHD-VN-2010","model":"Vàng Nắng","size":"20/10","modelEn":"Sunshine yellow","sizeEn":"20/10","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-10","sku":"HHD-VN-0803","model":"Vàng Nắng","size":"8/3","modelEn":"Sunshine yellow","sizeEn":"8/3","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-11","sku":"HHD-VN-VAL","model":"Vàng Nắng","size":"Valentine","modelEn":"Sunshine yellow","sizeEn":"Valentine","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-12","sku":"HHD-VN-TY","model":"Vàng Nắng","size":"Thank You","modelEn":"Sunshine yellow","sizeEn":"Thank You","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-2.webp"},{"id":"QT-huong-duong-13","sku":"HHD-CD-2011","model":"Cam Đào","size":"20/11","modelEn":"Peach orange","sizeEn":"20/11","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-14","sku":"HHD-CD-HBD","model":"Cam Đào","size":"Happy Birthday","modelEn":"Peach orange","sizeEn":"Happy Birthday","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-15","sku":"HHD-CD-2010","model":"Cam Đào","size":"20/10","modelEn":"Peach orange","sizeEn":"20/10","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-16","sku":"HHD-CD-0803","model":"Cam Đào","size":"8/3","modelEn":"Peach orange","sizeEn":"8/3","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-17","sku":"HHD-CD-VAL","model":"Cam Đào","size":"Valentine","modelEn":"Peach orange","sizeEn":"Valentine","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-18","sku":"HHD-CD-TY","model":"Cam Đào","size":"Thank You","modelEn":"Peach orange","sizeEn":"Thank You","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-3.webp"},{"id":"QT-huong-duong-19","sku":"HHD-TL-2011","model":"Tím Lavender","size":"20/11","modelEn":"Lavender","sizeEn":"20/11","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-20","sku":"HHD-TL-HBD","model":"Tím Lavender","size":"Happy Birthday","modelEn":"Lavender","sizeEn":"Happy Birthday","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-21","sku":"HHD-TL-2010","model":"Tím Lavender","size":"20/10","modelEn":"Lavender","sizeEn":"20/10","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-22","sku":"HHD-TL-0803","model":"Tím Lavender","size":"8/3","modelEn":"Lavender","sizeEn":"8/3","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-23","sku":"HHD-TL-VAL","model":"Tím Lavender","size":"Valentine","modelEn":"Lavender","sizeEn":"Valentine","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-24","sku":"HHD-TL-TY","model":"Tím Lavender","size":"Thank You","modelEn":"Lavender","sizeEn":"Thank You","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-4.webp"},{"id":"QT-huong-duong-25","sku":"HHD-TK-2011","model":"Trắng Kem","size":"20/11","modelEn":"Cream white","sizeEn":"20/11","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"},{"id":"QT-huong-duong-26","sku":"HHD-TK-HBD","model":"Trắng Kem","size":"Happy Birthday","modelEn":"Cream white","sizeEn":"Happy Birthday","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"},{"id":"QT-huong-duong-27","sku":"HHD-TK-2010","model":"Trắng Kem","size":"20/10","modelEn":"Cream white","sizeEn":"20/10","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"},{"id":"QT-huong-duong-28","sku":"HHD-TK-0803","model":"Trắng Kem","size":"8/3","modelEn":"Cream white","sizeEn":"8/3","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"},{"id":"QT-huong-duong-29","sku":"HHD-TK-VAL","model":"Trắng Kem","size":"Valentine","modelEn":"Cream white","sizeEn":"Valentine","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"},{"id":"QT-huong-duong-30","sku":"HHD-TK-TY","model":"Trắng Kem","size":"Thank You","modelEn":"Cream white","sizeEn":"Thank You","price":59000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong-duong-5.webp"}]},{"id":"dao-mai","name":"Combo 15 cành hoa đào hoa mai kẽm nhung","nameEn":"15-Stem Chenille Peach and Apricot Blossom Set","category":"Hoa kẽm nhung","description":"Bộ 15 cành hoa kẽm nhung trang trí Tết, gồm bốn màu. Chọn làm sẵn hoặc bộ nguyên liệu DIY để tự làm 15 cành.","descriptionEn":"Lunar New Year blossoms in yellow, white, red or blush pink. Choose 15 finished branches or materials to make them.","url":"https://quynh-tho-bio.onrender.com/combo-15-canh-hoa-dao-hoa-mai-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/dao-mai.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-1.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-2.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-3.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-4.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-5.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-6.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-7.webp","https://quynh-tho-bio.onrender.com/assets/dao-mai-8.webp"],"variants":[{"id":"QT-dao-mai-1","sku":"Đào Mai 1-Vàng-Set nguyên liệu","model":"Vàng","size":"Set nguyên liệu DIY","modelEn":"Yellow","sizeEn":"DIY kit","price":99000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai.webp"},{"id":"QT-dao-mai-2","sku":"Đào Mai 1-Vàng-Làm sẵn","model":"Vàng","size":"Làm sẵn","modelEn":"Yellow","sizeEn":"Ready-made","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai.webp"},{"id":"QT-dao-mai-3","sku":"Đào Mai 1-Trắng-Set nguyên liệu","model":"Trắng","size":"Set nguyên liệu DIY","modelEn":"White","sizeEn":"DIY kit","price":99000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-1.webp"},{"id":"QT-dao-mai-4","sku":"Đào Mai 1-Trắng-Làm sẵn","model":"Trắng","size":"Làm sẵn","modelEn":"White","sizeEn":"Ready-made","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-1.webp"},{"id":"QT-dao-mai-5","sku":"Đào Mai 1-Đỏ-Set nguyên liệu","model":"Đỏ","size":"Set nguyên liệu DIY","modelEn":"Red","sizeEn":"DIY kit","price":99000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-2.webp"},{"id":"QT-dao-mai-6","sku":"Đào Mai 1-Đỏ-Làm sẵn","model":"Đỏ","size":"Làm sẵn","modelEn":"Red","sizeEn":"Ready-made","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-2.webp"},{"id":"QT-dao-mai-7","sku":"Đào Mai 1-Hồng phấn-Set nguyên liệu","model":"Hồng phấn","size":"Set nguyên liệu DIY","modelEn":"Blush pink","sizeEn":"DIY kit","price":99000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-3.webp"},{"id":"QT-dao-mai-8","sku":"Đào Mai 1-Hồng phấn-Làm sẵn","model":"Hồng phấn","size":"Làm sẵn","modelEn":"Blush pink","sizeEn":"Ready-made","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/dao-mai-3.webp"}]},{"id":"lua","name":"Combo 30 bông lúa kẽm nhung handmade – lúa vàng trang trí Tết","nameEn":"30-Stem Handmade Chenille Rice Stalk Bouquet","category":"Hoa kẽm nhung","description":"Bộ 30 bông lúa vàng bằng kẽm nhung, phối thân lá xanh. Chọn làm sẵn hoặc set DIY, có hoặc không kèm bình nhựa. Cành dài 40 cm, bình nhựa cao 20 cm khi chọn kèm bình. Có kèm phụ kiện Tết.","descriptionEn":"Golden-yellow chenille rice stalks with green stems, finished or DIY, optional plastic vase. 40 cm stems; optional vase 20 cm tall. Lunar New Year decorations included.","url":"https://quynh-tho-bio.onrender.com/combo-30-bong-lua-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/lua.webp","https://quynh-tho-bio.onrender.com/assets/lua-1.webp","https://quynh-tho-bio.onrender.com/assets/lua-2.webp","https://quynh-tho-bio.onrender.com/assets/lua-3.webp","https://quynh-tho-bio.onrender.com/assets/lua-4.webp","https://quynh-tho-bio.onrender.com/assets/lua-5.webp","https://quynh-tho-bio.onrender.com/assets/lua-6.webp","https://quynh-tho-bio.onrender.com/assets/lua-diy-v2.webp"],"variants":[{"id":"QT-lua-1","sku":"Lúa 1-Set nguyên liệu-Không kèm bình","model":"Không kèm bình","size":"Set nguyên liệu DIY","modelEn":"Without vase","sizeEn":"DIY kit","price":79000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/lua-diy-v2.webp"},{"id":"QT-lua-2","sku":"Lúa 1-Làm sẵn-Không kèm bình","model":"Không kèm bình","size":"Làm sẵn","modelEn":"Without vase","sizeEn":"Ready-made","price":149000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/lua.webp"},{"id":"QT-lua-3","sku":"Lúa 1-Set nguyên liệu-Kèm bình nhựa","model":"Kèm bình nhựa","size":"Set nguyên liệu DIY","modelEn":"With plastic vase","sizeEn":"DIY kit","price":109000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/lua-diy-v2.webp"},{"id":"QT-lua-4","sku":"Lúa 1-Làm sẵn-Kèm bình nhựa","model":"Kèm bình nhựa","size":"Làm sẵn","modelEn":"With plastic vase","sizeEn":"Ready-made","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/lua.webp"}]},{"id":"vong","name":"Móc khóa vòng hoa Noel mini kẽm nhung – 5 mẫu","nameEn":"Mini Chenille Christmas Wreath Ornament – 5 Designs","category":"Trang trí Noel","description":"Vòng hoa Giáng sinh mini bằng kẽm nhung, dây treo và họa tiết lễ hội. Chọn mẫu yêu thích và hình thức làm sẵn hoặc tự làm. Một phân loại là một mẫu vòng; shop xác nhận quy cách bộ DIY.","descriptionEn":"Choose one of five festive mini wreaths, finished or DIY kit. Images illustrate the finished design.","url":"https://quynh-tho-bio.onrender.com/moc-treo-vong-hoa-noel-mini-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/vong.webp","https://quynh-tho-bio.onrender.com/assets/vong-1.webp","https://quynh-tho-bio.onrender.com/assets/vong-2.webp","https://quynh-tho-bio.onrender.com/assets/vong-3.webp","https://quynh-tho-bio.onrender.com/assets/vong-4.webp","https://quynh-tho-bio.onrender.com/assets/vong-5.webp"],"variants":[{"id":"QT-vong-1","sku":"Vòng Noel 1-Xanh nơ đỏ-Set nguyên liệu","model":"Xanh nơ đỏ","size":"Set nguyên liệu DIY","modelEn":"Green with red bow","sizeEn":"DIY kit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-1.webp"},{"id":"QT-vong-2","sku":"Vòng Noel 1-Xanh nơ đỏ-Làm sẵn","model":"Xanh nơ đỏ","size":"Làm sẵn","modelEn":"Green with red bow","sizeEn":"Ready-made","price":29000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-1.webp"},{"id":"QT-vong-3","sku":"Vòng Noel 1-Đỏ người tuyết-Set nguyên liệu","model":"Đỏ người tuyết","size":"Set nguyên liệu DIY","modelEn":"Red snowman","sizeEn":"DIY kit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-2.webp"},{"id":"QT-vong-4","sku":"Vòng Noel 1-Đỏ người tuyết-Làm sẵn","model":"Đỏ người tuyết","size":"Làm sẵn","modelEn":"Red snowman","sizeEn":"Ready-made","price":29000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-2.webp"},{"id":"QT-vong-5","sku":"Vòng Noel 1-Trắng đỏ bông tuyết-Set nguyên liệu","model":"Trắng đỏ bông tuyết","size":"Set nguyên liệu DIY","modelEn":"Red and white snowflakes","sizeEn":"DIY kit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-3.webp"},{"id":"QT-vong-6","sku":"Vòng Noel 1-Trắng đỏ bông tuyết-Làm sẵn","model":"Trắng đỏ bông tuyết","size":"Làm sẵn","modelEn":"Red and white snowflakes","sizeEn":"Ready-made","price":29000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-3.webp"},{"id":"QT-vong-7","sku":"Vòng Noel 1-Đỏ ông già Noel-Set nguyên liệu","model":"Đỏ ông già Noel","size":"Set nguyên liệu DIY","modelEn":"Red Santa","sizeEn":"DIY kit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-4.webp"},{"id":"QT-vong-8","sku":"Vòng Noel 1-Đỏ ông già Noel-Làm sẵn","model":"Đỏ ông già Noel","size":"Làm sẵn","modelEn":"Red Santa","sizeEn":"Ready-made","price":29000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-4.webp"},{"id":"QT-vong-9","sku":"Vòng Noel 1-Xanh ngôi nhà-Set nguyên liệu","model":"Xanh ngôi nhà","size":"Set nguyên liệu DIY","modelEn":"Green house","sizeEn":"DIY kit","price":19000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-5.webp"},{"id":"QT-vong-10","sku":"Vòng Noel 1-Xanh ngôi nhà-Làm sẵn","model":"Xanh ngôi nhà","size":"Làm sẵn","modelEn":"Green house","sizeEn":"Ready-made","price":29000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/vong-5.webp"}]},{"id":"toc","name":"Combo 12 cành hoa tóc tiên kẽm nhung","nameEn":"12-Stem Chenille Rain Lily Bouquet","category":"Hoa kẽm nhung","description":"Hoa tóc tiên kẽm nhung 12 cành, 6 màu sắc, chọn hoa làm sẵn hoặc bộ nguyên liệu để tự tạo hình. Phù hợp cắm bình, trang trí phòng khách và làm quà tặng. Không kèm bình.","descriptionEn":"Choose from six colors and two formats: finished chenille flowers or a DIY kit to make 12 stems. Vase not included.","url":"https://quynh-tho-bio.onrender.com/combo-12-canh-hoa-toc-tien-kem-nhung.html","images":["https://quynh-tho-bio.onrender.com/assets/toc.webp","https://quynh-tho-bio.onrender.com/assets/toc-1.webp","https://quynh-tho-bio.onrender.com/assets/toc-2.webp","https://quynh-tho-bio.onrender.com/assets/toc-3.webp","https://quynh-tho-bio.onrender.com/assets/toc-4.webp","https://quynh-tho-bio.onrender.com/assets/toc-5.webp","https://quynh-tho-bio.onrender.com/assets/toc-6.webp","https://quynh-tho-bio.onrender.com/assets/toc-7.webp","https://quynh-tho-bio.onrender.com/assets/toc-8.webp"],"variants":[{"id":"QT-toc-1","sku":"Hoa tóc tiên 1-Xanh dương-Set nguyên liệu","model":"Xanh dương","size":"Set nguyên liệu DIY","modelEn":"Blue","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-1.webp"},{"id":"QT-toc-2","sku":"Hoa tóc tiên 1-Xanh dương-Làm sẵn","model":"Xanh dương","size":"Làm sẵn","modelEn":"Blue","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-1.webp"},{"id":"QT-toc-3","sku":"Hoa tóc tiên 1-Hồng-Set nguyên liệu","model":"Hồng","size":"Set nguyên liệu DIY","modelEn":"Pink","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-2.webp"},{"id":"QT-toc-4","sku":"Hoa tóc tiên 1-Hồng-Làm sẵn","model":"Hồng","size":"Làm sẵn","modelEn":"Pink","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-2.webp"},{"id":"QT-toc-5","sku":"Hoa tóc tiên 1-Tím-Set nguyên liệu","model":"Tím","size":"Set nguyên liệu DIY","modelEn":"Purple","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-3.webp"},{"id":"QT-toc-6","sku":"Hoa tóc tiên 1-Tím-Làm sẵn","model":"Tím","size":"Làm sẵn","modelEn":"Purple","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-3.webp"},{"id":"QT-toc-7","sku":"Hoa tóc tiên 1-Trắng kem-Set nguyên liệu","model":"Trắng kem","size":"Set nguyên liệu DIY","modelEn":"Cream white","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-4.webp"},{"id":"QT-toc-8","sku":"Hoa tóc tiên 1-Trắng kem-Làm sẵn","model":"Trắng kem","size":"Làm sẵn","modelEn":"Cream white","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-4.webp"},{"id":"QT-toc-9","sku":"Hoa tóc tiên 1-Vàng-Set nguyên liệu","model":"Vàng","size":"Set nguyên liệu DIY","modelEn":"Yellow","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-5.webp"},{"id":"QT-toc-10","sku":"Hoa tóc tiên 1-Vàng-Làm sẵn","model":"Vàng","size":"Làm sẵn","modelEn":"Yellow","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-5.webp"},{"id":"QT-toc-11","sku":"Hoa tóc tiên 1-Đỏ-Set nguyên liệu","model":"Đỏ","size":"Set nguyên liệu DIY","modelEn":"Red","sizeEn":"DIY kit","price":120000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-6.webp"},{"id":"QT-toc-12","sku":"Hoa tóc tiên 1-Đỏ-Làm sẵn","model":"Đỏ","size":"Làm sẵn","modelEn":"Red","sizeEn":"Ready-made","price":300000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/toc-6.webp"}]},{"id":"cam","name":"Bó hoa cẩm tú cầu tai thỏ","nameEn":"Bunny-ear hydrangea bouquet","category":"Hoa kẽm nhung","description":"Bó cẩm tú cầu xanh pastel với đôi tai thỏ mềm, thích hợp làm quà tặng.","descriptionEn":"A pastel blue hydrangea bouquet with soft bunny ears, ideal as a gift.","url":"https://quynh-tho-bio.onrender.com/?san-pham=cam","images":["https://quynh-tho-bio.onrender.com/assets/cam.webp"],"variants":[{"id":"QT-cam-1","sku":"QT-cam-1","model":"Xanh pastel","size":"","modelEn":"Pastel blue","sizeEn":"","price":null,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/cam.webp"}]},{"id":"ly","name":"Hoa ly kẽm nhung handmade 5 cành","nameEn":"Handmade pipe cleaner lilies · 5 stems","category":"Hoa kẽm nhung","description":"Bộ 5 cành hoa ly kẽm nhung cùng màu, tạo hình thủ công với cánh thuôn dài, nụ hoa và lá xanh. Phù hợp cắm bình trang trí nhà, bàn làm việc hoặc làm quà. Không kèm bình cắm.","descriptionEn":"Five handmade pipe cleaner lily stems in one color, with petals, buds and leaves. Vase not included.","url":"https://quynh-tho-bio.onrender.com/hoa-ly-kem-nhung-5-canh.html","images":["https://quynh-tho-bio.onrender.com/assets/ly.webp","https://quynh-tho-bio.onrender.com/assets/ly-1.webp","https://quynh-tho-bio.onrender.com/assets/ly-2.webp","https://quynh-tho-bio.onrender.com/assets/ly-3.webp","https://quynh-tho-bio.onrender.com/assets/ly-4.webp","https://quynh-tho-bio.onrender.com/assets/ly-5.webp","https://quynh-tho-bio.onrender.com/assets/ly-6.webp","https://quynh-tho-bio.onrender.com/assets/ly-7.webp","https://quynh-tho-bio.onrender.com/assets/ly-8.webp","https://quynh-tho-bio.onrender.com/assets/ly-real-02.webp","https://quynh-tho-bio.onrender.com/assets/ly-real-03.webp","https://quynh-tho-bio.onrender.com/assets/ly-real-04.webp"],"variants":[{"id":"QT-ly-1","sku":"HL 5 cành 1-Hồng san hô-Set nguyên liệu","model":"Hồng san hô","size":"Set nguyên liệu DIY","modelEn":"Coral pink","sizeEn":"DIY kit","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-1.webp"},{"id":"QT-ly-2","sku":"HL 5 cành 1-Hồng san hô-Làm sẵn","model":"Hồng san hô","size":"Làm sẵn","modelEn":"Coral pink","sizeEn":"Ready-made","price":299000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-1.webp"},{"id":"QT-ly-3","sku":"HL 5 cành 1-Trắng kem-Set nguyên liệu","model":"Trắng kem","size":"Set nguyên liệu DIY","modelEn":"Cream white","sizeEn":"DIY kit","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-2.webp"},{"id":"QT-ly-4","sku":"HL 5 cành 1-Trắng kem-Làm sẵn","model":"Trắng kem","size":"Làm sẵn","modelEn":"Cream white","sizeEn":"Ready-made","price":299000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-2.webp"},{"id":"QT-ly-5","sku":"HL 5 cành 1-Vàng kem-Set nguyên liệu","model":"Vàng kem","size":"Set nguyên liệu DIY","modelEn":"Cream yellow","sizeEn":"DIY kit","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-3.webp"},{"id":"QT-ly-6","sku":"HL 5 cành 1-Vàng kem-Làm sẵn","model":"Vàng kem","size":"Làm sẵn","modelEn":"Cream yellow","sizeEn":"Ready-made","price":299000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-3.webp"},{"id":"QT-ly-7","sku":"HL 5 cành 1-Cam đào-Set nguyên liệu","model":"Cam đào","size":"Set nguyên liệu DIY","modelEn":"Peach","sizeEn":"DIY kit","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-4.webp"},{"id":"QT-ly-8","sku":"HL 5 cành 1-Cam đào-Làm sẵn","model":"Cam đào","size":"Làm sẵn","modelEn":"Peach","sizeEn":"Ready-made","price":299000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-4.webp"},{"id":"QT-ly-9","sku":"HL 5 cành 1-Tím pastel-Set nguyên liệu","model":"Tím pastel","size":"Set nguyên liệu DIY","modelEn":"Pastel purple","sizeEn":"DIY kit","price":179000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-5.webp"},{"id":"QT-ly-10","sku":"HL 5 cành 1-Tím pastel-Làm sẵn","model":"Tím pastel","size":"Làm sẵn","modelEn":"Pastel purple","sizeEn":"Ready-made","price":299000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/ly-5.webp"}]},{"id":"moc","name":"Móc khóa cây thông Noel","nameEn":"Christmas tree keychain","category":"Móc khóa","description":"Phụ kiện kẽm nhung treo túi hoặc balô. Chọn bộ nguyên liệu tự làm hoặc mẫu đã hoàn thiện.","descriptionEn":"A pipe cleaner accessory for bags and backpacks. Choose a DIY kit or an assembled keychain.","url":"https://quynh-tho-bio.onrender.com/?san-pham=moc","images":["https://quynh-tho-bio.onrender.com/assets/moc.webp"],"variants":[{"id":"QT-moc-1","sku":"QT-moc-1","model":"Xanh lá","size":"Set nguyên liệu DIY","modelEn":"Green","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-2","sku":"QT-moc-2","model":"Xanh lá","size":"Làm sẵn","modelEn":"Green","sizeEn":"Ready-made","price":49000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-3","sku":"QT-moc-3","model":"Xanh dương","size":"Set nguyên liệu DIY","modelEn":"Blue","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-4","sku":"QT-moc-4","model":"Xanh dương","size":"Làm sẵn","modelEn":"Blue","sizeEn":"Ready-made","price":49000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-5","sku":"QT-moc-5","model":"Hồng","size":"Set nguyên liệu DIY","modelEn":"Pink","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-6","sku":"QT-moc-6","model":"Hồng","size":"Làm sẵn","modelEn":"Pink","sizeEn":"Ready-made","price":49000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-7","sku":"QT-moc-7","model":"Tím","size":"Set nguyên liệu DIY","modelEn":"Purple","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-8","sku":"QT-moc-8","model":"Tím","size":"Làm sẵn","modelEn":"Purple","sizeEn":"Ready-made","price":49000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-9","sku":"QT-moc-9","model":"Vàng","size":"Set nguyên liệu DIY","modelEn":"Yellow","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"},{"id":"QT-moc-10","sku":"QT-moc-10","model":"Vàng","size":"Làm sẵn","modelEn":"Yellow","sizeEn":"Ready-made","price":49000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/moc.webp"}]},{"id":"huong","name":"Chậu hoa hướng dương kẽm nhung","nameEn":"Potted pipe cleaner sunflowers","category":"Hoa kẽm nhung","description":"Chậu hướng dương vàng để trang trí góc làm việc hoặc làm quà.","descriptionEn":"Yellow sunflowers for a desk, shelf or gift.","url":"https://quynh-tho-bio.onrender.com/?san-pham=huong","images":["https://quynh-tho-bio.onrender.com/assets/huong.webp"],"variants":[{"id":"QT-huong-1","sku":"QT-huong-1","model":"Vàng","size":"","modelEn":"Yellow","sizeEn":"","price":null,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/huong.webp"}]},{"id":"gay","name":"Gậy pháo hoa cây thông Noel kẽm nhung có đèn LED","nameEn":"LED Christmas tree firework wand","category":"Trang trí Noel","description":"Gậy cây thông mini bằng kẽm nhung, có dây đèn LED và hộp pin. Dùng để chụp ảnh Giáng sinh, trang trí hoặc làm quà handmade. Mỗi bộ tương ứng 1 gậy.","descriptionEn":"A miniature pipe cleaner Christmas tree wand with LED lights and a battery holder. For festive photos, decorating or gifting. One wand per set.","url":"https://quynh-tho-bio.onrender.com/gay-phao-hoa-cay-thong-noel-kem-nhung-led.html","images":["https://quynh-tho-bio.onrender.com/assets/gay.webp","https://quynh-tho-bio.onrender.com/assets/gay-1.webp","https://quynh-tho-bio.onrender.com/assets/gay-2.webp","https://quynh-tho-bio.onrender.com/assets/gay-3.webp","https://quynh-tho-bio.onrender.com/assets/gay-4.webp","https://quynh-tho-bio.onrender.com/assets/gay-5.webp","https://quynh-tho-bio.onrender.com/assets/gay-6.webp","https://quynh-tho-bio.onrender.com/assets/gay-7.webp"],"variants":[{"id":"QT-gay-1","sku":"Gậy Noel 1-Xanh lá-Set nguyên liệu","model":"Xanh lá","size":"Set nguyên liệu DIY","modelEn":"Green","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-1.webp"},{"id":"QT-gay-2","sku":"Gậy Noel 1-Xanh lá-Làm sẵn","model":"Xanh lá","size":"Làm sẵn","modelEn":"Green","sizeEn":"Ready-made","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-1.webp"},{"id":"QT-gay-3","sku":"Gậy Noel 1-Hồng pastel-Set nguyên liệu","model":"Hồng pastel","size":"Set nguyên liệu DIY","modelEn":"Pastel pink","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-2.webp"},{"id":"QT-gay-4","sku":"Gậy Noel 1-Hồng pastel-Làm sẵn","model":"Hồng pastel","size":"Làm sẵn","modelEn":"Pastel pink","sizeEn":"Ready-made","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-2.webp"},{"id":"QT-gay-5","sku":"Gậy Noel 1-Xanh dương-Set nguyên liệu","model":"Xanh dương","size":"Set nguyên liệu DIY","modelEn":"Blue","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-3.webp"},{"id":"QT-gay-6","sku":"Gậy Noel 1-Xanh dương-Làm sẵn","model":"Xanh dương","size":"Làm sẵn","modelEn":"Blue","sizeEn":"Ready-made","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-3.webp"},{"id":"QT-gay-7","sku":"Gậy Noel 1-Tím pastel-Set nguyên liệu","model":"Tím pastel","size":"Set nguyên liệu DIY","modelEn":"Pastel purple","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-4.webp"},{"id":"QT-gay-8","sku":"Gậy Noel 1-Tím pastel-Làm sẵn","model":"Tím pastel","size":"Làm sẵn","modelEn":"Pastel purple","sizeEn":"Ready-made","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-4.webp"},{"id":"QT-gay-9","sku":"Gậy Noel 1-Trắng kem-Set nguyên liệu","model":"Trắng kem","size":"Set nguyên liệu DIY","modelEn":"Cream white","sizeEn":"DIY kit","price":39000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-5.webp"},{"id":"QT-gay-10","sku":"Gậy Noel 1-Trắng kem-Làm sẵn","model":"Trắng kem","size":"Làm sẵn","modelEn":"Cream white","sizeEn":"Ready-made","price":69000,"stock":null,"photo":"https://quynh-tho-bio.onrender.com/assets/gay-5.webp"}]}],"policy":{"shipping":25000,"freeAbove":50000,"discountFrom":3,"discountPercent":10,"wholesale":17000,"wholesaleFrom":10}},"md":{"products":[{"id":"TT-MOUSEPAD-V1","name":"Lót chuột Tuổi thơ 8X–9X","nameEn":"Vietnamese 8X–9X Childhood Mousepad","description":"Ảnh phối cảnh minh họa. Liên hệ shop xác nhận hàng.","descriptionEn":"Vietnamese retro mousepad, Childhood video games, 20.5 × 24.5 cm. Rounded corners and stitched edges. Illustrative mockup. Ask us to confirm availability.","category":"Lót chuột","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt01-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt01-s/","images":["https://mini-decor-bio.onrender.com/images/tuoi-tho-01.jpg","https://mini-decor-bio.onrender.com/images/tt01-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tuoi-tho-03.jpg","https://mini-decor-bio.onrender.com/images/tuoi-tho-02.jpg","https://mini-decor-bio.onrender.com/images/tt02-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt03-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt04-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt05-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt06-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt07-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt08-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt09-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt10-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt11-mousepad.jpg","https://mini-decor-bio.onrender.com/images/tt12-mousepad.jpg"],"video":"","variants":[{"id":"MD034","sku":"TT-MOUSEPAD-TT01-S","model":"TT01 Máy chơi game tuổi thơ","modelEn":"TT01 Childhood video games","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt01-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt01-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt01-s/"},{"id":"MD035","sku":"TT-MOUSEPAD-TT01-L","model":"TT01 Máy chơi game tuổi thơ","modelEn":"TT01 Childhood video games","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt01-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt01-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt01-l/"},{"id":"MD036","sku":"TT-MOUSEPAD-TT02-S","model":"TT02 Tiệm tạp hóa ngày xưa","modelEn":"TT02 Vintage grocery shop","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt02-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt02-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt02-s/"},{"id":"MD037","sku":"TT-MOUSEPAD-TT02-L","model":"TT02 Tiệm tạp hóa ngày xưa","modelEn":"TT02 Vintage grocery shop","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt02-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt02-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt02-l/"},{"id":"MD038","sku":"TT-MOUSEPAD-TT03-S","model":"TT03 Băng cassette","modelEn":"TT03 Cassette tapes","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt03-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt03-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt03-s/"},{"id":"MD039","sku":"TT-MOUSEPAD-TT03-L","model":"TT03 Băng cassette","modelEn":"TT03 Cassette tapes","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt03-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt03-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt03-l/"},{"id":"MD040","sku":"TT-MOUSEPAD-TT04-S","model":"TT04 Truyền hình ngày ấy","modelEn":"TT04 Retro television","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt04-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt04-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt04-s/"},{"id":"MD041","sku":"TT-MOUSEPAD-TT04-L","model":"TT04 Truyền hình ngày ấy","modelEn":"TT04 Retro television","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt04-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt04-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt04-l/"},{"id":"MD042","sku":"TT-MOUSEPAD-TT05-S","model":"TT05 Sân trường tuổi thơ","modelEn":"TT05 Schoolyard memories","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt05-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt05-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt05-s/"},{"id":"MD043","sku":"TT-MOUSEPAD-TT05-L","model":"TT05 Sân trường tuổi thơ","modelEn":"TT05 Schoolyard memories","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt05-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt05-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt05-l/"},{"id":"MD044","sku":"TT-MOUSEPAD-TT06-S","model":"TT06 Trò chơi dân gian","modelEn":"TT06 Folk games","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt06-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt06-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt06-s/"},{"id":"MD045","sku":"TT-MOUSEPAD-TT06-L","model":"TT06 Trò chơi dân gian","modelEn":"TT06 Folk games","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt06-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt06-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt06-l/"},{"id":"MD046","sku":"TT-MOUSEPAD-TT07-S","model":"TT07 Kho báu của con trai","modelEn":"TT07 Boys’ treasures","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt07-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt07-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt07-s/"},{"id":"MD047","sku":"TT-MOUSEPAD-TT07-L","model":"TT07 Kho báu của con trai","modelEn":"TT07 Boys’ treasures","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt07-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt07-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt07-l/"},{"id":"MD048","sku":"TT-MOUSEPAD-TT08-S","model":"TT08 Kho báu của con gái","modelEn":"TT08 Girls’ treasures","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt08-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt08-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt08-s/"},{"id":"MD049","sku":"TT-MOUSEPAD-TT08-L","model":"TT08 Kho báu của con gái","modelEn":"TT08 Girls’ treasures","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt08-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt08-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt08-l/"},{"id":"MD050","sku":"TT-MOUSEPAD-TT09-S","model":"TT09 Mùa hè làng quê","modelEn":"TT09 Countryside summer","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt09-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt09-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt09-s/"},{"id":"MD051","sku":"TT-MOUSEPAD-TT09-L","model":"TT09 Mùa hè làng quê","modelEn":"TT09 Countryside summer","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt09-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt09-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt09-l/"},{"id":"MD052","sku":"TT-MOUSEPAD-TT10-S","model":"TT10 Trung thu ngày xưa","modelEn":"TT10 Mid-Autumn memories","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt10-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt10-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt10-s/"},{"id":"MD053","sku":"TT-MOUSEPAD-TT10-L","model":"TT10 Trung thu ngày xưa","modelEn":"TT10 Mid-Autumn memories","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt10-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt10-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt10-l/"},{"id":"MD054","sku":"TT-MOUSEPAD-TT11-S","model":"TT11 Tết thời thơ ấu","modelEn":"TT11 Childhood Tết","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt11-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt11-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt11-s/"},{"id":"MD055","sku":"TT-MOUSEPAD-TT11-L","model":"TT11 Tết thời thơ ấu","modelEn":"TT11 Childhood Tết","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt11-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt11-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt11-l/"},{"id":"MD056","sku":"TT-MOUSEPAD-TT12-S","model":"TT12 Cả một trời tuổi thơ","modelEn":"TT12 A childhood of memories","size":"S","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt12-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt12-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt12-s/"},{"id":"MD057","sku":"TT-MOUSEPAD-TT12-L","model":"TT12 Cả một trời tuổi thơ","modelEn":"TT12 A childhood of memories","size":"L","price":79000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tt12-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-tuoi-tho-8x-9x-tt12-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/childhood-mousepad-tt12-l/"}]},{"id":"GX-MOUSEPAD-V1","name":"Lót chuột hoài cổ – Góc Xưa Studio","nameEn":"Goc Xua Studio – Vietnamese Nostalgic Mousepad","description":"Một lót chuột theo mẫu đã chọn. Ảnh phối cảnh minh họa, liên hệ xác nhận hàng.","category":"Lót chuột","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx01-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx01-s/","images":["https://mini-decor-bio.onrender.com/images/goc-xua-01.jpg","https://mini-decor-bio.onrender.com/images/gx01-mousepad.jpg","https://mini-decor-bio.onrender.com/images/goc-xua-06.jpg","https://mini-decor-bio.onrender.com/images/goc-xua-09.jpg","https://mini-decor-bio.onrender.com/images/gx02-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx03-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx04-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx05-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx06-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx07-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx08-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx09-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx10-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx11-mousepad.jpg","https://mini-decor-bio.onrender.com/images/gx12-mousepad.jpg"],"video":"","variants":[{"id":"MD010","sku":"GX-MOUSEPAD-GX01-S","model":"GX01 Chăn con công","modelEn":"GX01 Peacock blanket","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx01-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx01-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx01-s/"},{"id":"MD011","sku":"GX-MOUSEPAD-GX01-L","model":"GX01 Chăn con công","modelEn":"GX01 Peacock blanket","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx01-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx01-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx01-l/"},{"id":"MD012","sku":"GX-MOUSEPAD-GX02-S","model":"GX02 Gạch bông vàng","modelEn":"GX02 Golden encaustic tiles","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx02-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx02-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx02-s/"},{"id":"MD013","sku":"GX-MOUSEPAD-GX02-L","model":"GX02 Gạch bông vàng","modelEn":"GX02 Golden encaustic tiles","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx02-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx02-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx02-l/"},{"id":"MD014","sku":"GX-MOUSEPAD-GX03-S","model":"GX03 Trống đồng","modelEn":"GX03 Dong Son bronze drum","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx03-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx03-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx03-s/"},{"id":"MD015","sku":"GX-MOUSEPAD-GX03-L","model":"GX03 Trống đồng","modelEn":"GX03 Dong Son bronze drum","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx03-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx03-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx03-l/"},{"id":"MD016","sku":"GX-MOUSEPAD-GX04-S","model":"GX04 Gốm lam – Rồng","modelEn":"GX04 Blue and white pottery – Dragon","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx04-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx04-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx04-s/"},{"id":"MD017","sku":"GX-MOUSEPAD-GX04-L","model":"GX04 Gốm lam – Rồng","modelEn":"GX04 Blue and white pottery – Dragon","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx04-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx04-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx04-l/"},{"id":"MD018","sku":"GX-MOUSEPAD-GX05-S","model":"GX05 Gốm lam – Sen","modelEn":"GX05 Blue and white pottery – Lotus","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx05-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx05-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx05-s/"},{"id":"MD019","sku":"GX-MOUSEPAD-GX05-L","model":"GX05 Gốm lam – Sen","modelEn":"GX05 Blue and white pottery – Lotus","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx05-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx05-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx05-l/"},{"id":"MD020","sku":"GX-MOUSEPAD-GX06-S","model":"GX06 Đám cưới chuột","modelEn":"GX06 Mouse wedding","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx06-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx06-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx06-s/"},{"id":"MD021","sku":"GX-MOUSEPAD-GX06-L","model":"GX06 Đám cưới chuột","modelEn":"GX06 Mouse wedding","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx06-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx06-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx06-l/"},{"id":"MD022","sku":"GX-MOUSEPAD-GX07-S","model":"GX07 Lợn đàn","modelEn":"GX07 Dong Ho pigs","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx07-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx07-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx07-s/"},{"id":"MD023","sku":"GX-MOUSEPAD-GX07-L","model":"GX07 Lợn đàn","modelEn":"GX07 Dong Ho pigs","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx07-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx07-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx07-l/"},{"id":"MD024","sku":"GX-MOUSEPAD-GX08-S","model":"GX08 Chiếu hoa","modelEn":"GX08 Floral woven mat","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx08-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx08-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx08-s/"},{"id":"MD025","sku":"GX-MOUSEPAD-GX08-L","model":"GX08 Chiếu hoa","modelEn":"GX08 Floral woven mat","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx08-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx08-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx08-l/"},{"id":"MD026","sku":"GX-MOUSEPAD-GX09-S","model":"GX09 Thổ cẩm","modelEn":"GX09 Highland brocade","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx09-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx09-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx09-s/"},{"id":"MD027","sku":"GX-MOUSEPAD-GX09-L","model":"GX09 Thổ cẩm","modelEn":"GX09 Highland brocade","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx09-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx09-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx09-l/"},{"id":"MD028","sku":"GX-MOUSEPAD-GX10-S","model":"GX10 Mây tre đan","modelEn":"GX10 Bamboo and rattan weave","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx10-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx10-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx10-s/"},{"id":"MD029","sku":"GX-MOUSEPAD-GX10-L","model":"GX10 Mây tre đan","modelEn":"GX10 Bamboo and rattan weave","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx10-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx10-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx10-l/"},{"id":"MD030","sku":"GX-MOUSEPAD-GX11-S","model":"GX11 Vở ô ly","modelEn":"GX11 School exercise book","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx11-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx11-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx11-s/"},{"id":"MD031","sku":"GX-MOUSEPAD-GX11-L","model":"GX11 Vở ô ly","modelEn":"GX11 School exercise book","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx11-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx11-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx11-l/"},{"id":"MD032","sku":"GX-MOUSEPAD-GX12-S","model":"GX12 Gạch bông xanh","modelEn":"GX12 Vintage blue tiles","size":"S","price":59000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx12-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx12-s/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx12-s/"},{"id":"MD033","sku":"GX-MOUSEPAD-GX12-L","model":"GX12 Gạch bông xanh","modelEn":"GX12 Vintage blue tiles","size":"L","price":69000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/gx12-mousepad.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/lot-chuot-goc-xua-gx12-l/","urlEn":"https://mini-decor-bio.onrender.com/en/products/goc-xua-mousepad-gx12-l/"}]},{"id":"MD009","name":"Mặt Phật thiền mini hợp kim có khoen treo","nameEn":"Mini Buddha Alloy Charm with Hanging Loop","description":"Mặt Phật chắp tay bằng hợp kim màu vàng, có khoen treo để phối móc khóa, vòng tay và phụ kiện DIY. Kích thước tham khảo 2,6–2,7 × 1,3 cm. Một charm mỗi chiếc.","category":"Phụ kiện","url":"https://mini-decor-bio.onrender.com/san-pham/mat-phat-thien-mini-hop-kim/","urlEn":"https://mini-decor-bio.onrender.com/en/products/mini-buddha-alloy-charm/","images":["https://mini-decor-bio.onrender.com/images/md009-cover.png","https://mini-decor-bio.onrender.com/images/md009-2.png","https://mini-decor-bio.onrender.com/images/md009-3.png","https://mini-decor-bio.onrender.com/images/md009-4.png","https://mini-decor-bio.onrender.com/images/md009-5.png"],"video":"","variants":[{"id":"MD009","sku":"PTKH-PHATTHIEN-27","model":"Mặt Phật thiền mini","modelEn":"Mini Buddha Charm","size":"","price":39000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/md009-cover.png","url":"https://mini-decor-bio.onrender.com/san-pham/mat-phat-thien-mini-hop-kim/","urlEn":"https://mini-decor-bio.onrender.com/en/products/mini-buddha-alloy-charm/"}]},{"id":"MD008","name":"Nam châm tủ lạnh 3D Dragon Ball Z – Đại chiến Saiyan","nameEn":"Dragon Ball Z 3D Fridge Magnet – Saiyan Saga","description":"Nam châm trang trí nổi 3D chủ đề Dragon Ball Z, với Goku, Vegeta, Piccolo và các chiến binh Saiyan. Kích thước tham khảo khoảng 8 × 8 cm theo ảnh đo thực tế.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-dragon-ball-z/","urlEn":"https://mini-decor-bio.onrender.com/en/products/dragon-ball-z-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/md008-cover.jpg","https://mini-decor-bio.onrender.com/images/md008-02.jpg","https://mini-decor-bio.onrender.com/images/md008-03.jpg","https://mini-decor-bio.onrender.com/images/md008-04.jpg","https://mini-decor-bio.onrender.com/images/md008-05.jpg","https://mini-decor-bio.onrender.com/images/md008-06.jpg"],"video":"https://mini-decor-bio.onrender.com/videos/md008.mp4","variants":[{"id":"MD008","sku":"MIU-NC-DRAGONBALLZ","model":"Dragon Ball Z – Saiyan","modelEn":"Dragon Ball Z – Saiyan Saga","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/md008-cover.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-dragon-ball-z/","urlEn":"https://mini-decor-bio.onrender.com/en/products/dragon-ball-z-3d-fridge-magnet/"}]},{"id":"MD007","name":"Nam châm tủ lạnh 3D Thanh Gươm Diệt Quỷ – Tanjiro & Trụ cột","nameEn":"Demon Slayer 3D Fridge Magnet – Tanjiro & Hashira","description":"Nam châm trang trí nổi 3D chủ đề Thanh Gươm Diệt Quỷ, với Tanjiro, Nezuko và các Trụ cột. Kích thước tham khảo khoảng 8 × 8 cm theo ảnh thảm đo thật.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-thanh-guom-diet-quy/","urlEn":"https://mini-decor-bio.onrender.com/en/products/demon-slayer-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/md007-drive-ai-01.jpg","https://mini-decor-bio.onrender.com/images/md007-drive-ai-02.jpg","https://mini-decor-bio.onrender.com/images/md007-drive-ai-03.jpg","https://mini-decor-bio.onrender.com/images/md007-drive-ai-04.jpg","https://mini-decor-bio.onrender.com/images/md007-drive-ai-05.jpg"],"video":"https://mini-decor-bio.onrender.com/videos/md007.mp4","variants":[{"id":"MD007","sku":"MIU-NC-DEMONSLAYER","model":"Thanh Gươm Diệt Quỷ","modelEn":"Demon Slayer – Tanjiro & Hashira","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/md007-drive-ai-01.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-thanh-guom-diet-quy/","urlEn":"https://mini-decor-bio.onrender.com/en/products/demon-slayer-3d-fridge-magnet/"}]},{"id":"MD006","name":"Nam châm tủ lạnh 3D One Piece – Băng Mũ Rơm & Thousand Sunny","nameEn":"One Piece Straw Hat Pirates & Thousand Sunny 3D Fridge Magnet","description":"Nam châm tủ lạnh 3D tái hiện Luffy và băng Mũ Rơm trên tàu Thousand Sunny, với cánh buồm, sóng biển và các nhân vật nổi nhiều lớp. Kích thước tham khảo khoảng 7 × 7 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-one-piece-bang-mu-rom/","urlEn":"https://mini-decor-bio.onrender.com/en/products/one-piece-straw-hat-thousand-sunny-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/straw-hat-md006-cover.jpg","https://mini-decor-bio.onrender.com/images/straw-hat-md006-1.jpg","https://mini-decor-bio.onrender.com/images/straw-hat-md006-2.jpg","https://mini-decor-bio.onrender.com/images/straw-hat-md006-3.jpg","https://mini-decor-bio.onrender.com/images/straw-hat-md006-4.jpg","https://mini-decor-bio.onrender.com/images/straw-hat-md006-5.jpg"],"video":"","variants":[{"id":"MD006","sku":"MIU-NC-STRAWHAT","model":"One Piece – Băng Mũ Rơm","modelEn":"One Piece – Straw Hat Pirates","size":"","price":29000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/straw-hat-md006-cover.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-one-piece-bang-mu-rom/","urlEn":"https://mini-decor-bio.onrender.com/en/products/one-piece-straw-hat-thousand-sunny-3d-fridge-magnet/"}]},{"id":"MD005","name":"Nam châm tủ lạnh 3D Tom & Jerry","nameEn":"Tom & Jerry 3D Fridge Magnet","description":"Nam châm nhựa nổi 3D tái hiện cảnh Tom đuổi theo Jerry cầm phô mai, cùng chồng sách, đồng hồ và cốc sữa. Kích thước tham khảo khoảng 8 × 8 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-tom-jerry/","urlEn":"https://mini-decor-bio.onrender.com/en/products/tom-jerry-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/tom-jerry-md005-cover.jpg","https://mini-decor-bio.onrender.com/images/tom-jerry-md005-1.jpg","https://mini-decor-bio.onrender.com/images/tom-jerry-md005-2.jpg","https://mini-decor-bio.onrender.com/images/tom-jerry-md005-3.jpg","https://mini-decor-bio.onrender.com/images/tom-jerry-md005-4.jpg","https://mini-decor-bio.onrender.com/images/tom-jerry-md005-5.jpg"],"video":"","variants":[{"id":"MD005","sku":"MIU-NC-TOMJERRY-8X8","model":"Tom & Jerry","modelEn":"Tom & Jerry","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/tom-jerry-md005-cover.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-tom-jerry/","urlEn":"https://mini-decor-bio.onrender.com/en/products/tom-jerry-3d-fridge-magnet/"}]},{"id":"MD004","name":"Nam châm tủ lạnh 3D – Thế giới Pokémon","nameEn":"Pokémon World 3D Fridge Magnet","description":"Nam châm nhựa nổi 3D tái hiện thế giới Pokémon với Pikachu, các Pokémon và nhóm huấn luyện viên. Kích thước khoảng 8 × 8 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-the-gioi-pokemon/","urlEn":"https://mini-decor-bio.onrender.com/en/products/pokemon-world-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/pokemon-md004-1.jpg","https://mini-decor-bio.onrender.com/images/pokemon-md004-2.jpg","https://mini-decor-bio.onrender.com/images/pokemon-md004-3.jpg","https://mini-decor-bio.onrender.com/images/pokemon-md004-4.jpg","https://mini-decor-bio.onrender.com/images/pokemon-md004-5.jpg","https://mini-decor-bio.onrender.com/images/pokemon-md004-6.jpg"],"video":"","variants":[{"id":"MD004","sku":"MD004","model":"Thế giới Pokémon","modelEn":"Pokémon World","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/pokemon-md004-1.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-the-gioi-pokemon/","urlEn":"https://mini-decor-bio.onrender.com/en/products/pokemon-world-3d-fridge-magnet/"}]},{"id":"MD003","name":"Nam châm tủ lạnh 3D Doraemon – Căn phòng Nobita","nameEn":"Doraemon & Nobita's Room 3D Fridge Magnet","description":"Nam châm nhựa nổi 3D tái hiện căn phòng Nobita với Doraemon, bàn học, cửa sổ, kệ sách và bánh rán. Kích thước khoảng 8 × 8 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-doraemon-can-phong-nobita/","urlEn":"https://mini-decor-bio.onrender.com/en/products/doraemon-nobita-room-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/doraemon-nobita-cover-ai.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-2.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-3.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-4.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-5.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-6.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-7.jpg","https://mini-decor-bio.onrender.com/images/doraemon-nobita-8.jpg"],"video":"","variants":[{"id":"MD003","sku":"MD003","model":"Doraemon – Phòng Nobita","modelEn":"Doraemon – Nobita’s Room","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/doraemon-nobita-cover-ai.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-doraemon-can-phong-nobita/","urlEn":"https://mini-decor-bio.onrender.com/en/products/doraemon-nobita-room-3d-fridge-magnet/"}]},{"id":"MD002","name":"Nam châm tủ lạnh 3D One Piece Marineford – Đại chiến đỉnh cao","nameEn":"One Piece Marineford 3D Resin Fridge Magnet","description":"Nam châm resin nổi 3D chủ đề Marineford, tái hiện Đại chiến đỉnh cao với Luffy, Ace, Râu Trắng và Hải quân. Kích thước 8 × 8 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-one-piece-marineford/","urlEn":"https://mini-decor-bio.onrender.com/en/products/one-piece-marineford-3d-resin-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/marineford-md002-1.jpg","https://mini-decor-bio.onrender.com/images/marineford-md002-2.jpg","https://mini-decor-bio.onrender.com/images/marineford-md002-3.jpg","https://mini-decor-bio.onrender.com/images/marineford-md002-4.jpg","https://mini-decor-bio.onrender.com/images/marineford-md002-5.jpg"],"video":"","variants":[{"id":"MD002","sku":"MD002","model":"One Piece – Marineford","modelEn":"One Piece – Marineford","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/marineford-md002-1.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-one-piece-marineford/","urlEn":"https://mini-decor-bio.onrender.com/en/products/one-piece-marineford-3d-resin-fridge-magnet/"}]},{"id":"MD001","name":"Nam châm tủ lạnh 3D – Đại gia đình Conan","nameEn":"Detective Conan & Mori Office 3D Fridge Magnet","description":"Nam châm nhựa nổi 3D, tạo hình nhóm nhân vật Conan trước văn phòng thám tử Mori. Kích thước khoảng 8 × 8 cm.","category":"Nam châm tủ lạnh","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-conan/","urlEn":"https://mini-decor-bio.onrender.com/en/products/detective-conan-mori-office-3d-fridge-magnet/","images":["https://mini-decor-bio.onrender.com/images/conan-md001-1.jpg","https://mini-decor-bio.onrender.com/images/conan-md001-2.jpg","https://mini-decor-bio.onrender.com/images/conan-md001-3.jpg","https://mini-decor-bio.onrender.com/images/conan-md001-4.jpg","https://mini-decor-bio.onrender.com/images/conan-md001-5.jpg","https://mini-decor-bio.onrender.com/images/conan-md001-6.jpg"],"video":"","variants":[{"id":"MD001","sku":"MD001","model":"Đại gia đình Conan","modelEn":"Detective Conan","size":"","price":49000,"stock":null,"photo":"https://mini-decor-bio.onrender.com/images/conan-md001-1.jpg","url":"https://mini-decor-bio.onrender.com/san-pham/nam-cham-tu-lanh-3d-conan/","urlEn":"https://mini-decor-bio.onrender.com/en/products/detective-conan-mori-office-3d-fridge-magnet/"}]}],"policy":{"shipping":20000,"freeAbove":50000,"discountFrom":3,"discountPercent":10}}};

const seasonalScript=document.currentScript.src;
const qt=document.currentScript.dataset.shop==='qt';
const store=qt?'qt':'md';
const previewURL=window.shopPhoto||((url)=>url);
const en=document.documentElement.lang==='en';
const t=(vi,eng)=>en?eng:vi,$id=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&"<>'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const brand=qt?'Quỳnh Thỏ Handmade':'Mini Decor';
const layered=[];
const nativePanels=typeof document.createElement('dialog').showModal==='function';
function supportPanel(d){
  if(nativePanels)return;
  d.classList.add('ch-panel');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.open=false;d.hidden=true;d.tabIndex=-1;
  d.showModal=()=>{
    if(d.open)return;
    d.previousFocus=document.activeElement;
    layered.push(d);d.hidden=false;d.open=true;d.setAttribute('open','');
    d.style.zIndex=2147483500+layered.length;
    document.body.classList.add('ch-mask');
    d.focus({preventScroll:true});
  };
  d.close=()=>{
    if(!d.open)return;
    layered.splice(layered.indexOf(d),1);d.open=false;d.removeAttribute('open');d.hidden=true;
    if(!layered.length)document.body.classList.remove('ch-mask');
    d.previousFocus?.focus?.({preventScroll:true});d.dispatchEvent(new Event('close'));
  };
}
if(!nativePanels)document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!layered.length)return;
  const top=layered[layered.length-1];
  if(top.dispatchEvent(new Event('cancel',{cancelable:true})))top.close();
});
const phone=qt?'0399865463':'0963898871',intl='84'+phone.slice(1),wa='https://wa.me/'+intl;
const api='https://mini-decor-analytics.onrender.com/store/'+store;
const unit=p=>en?Math.round(p.price*200/26000):p.price,usd=en;
const money=n=>n==null?t('Liên hệ','Ask shop'):usd?'$'+(n/100).toFixed(2):n.toLocaleString('vi-VN')+'đ';
const home=qt?en?'/?lang=en':'/':en?'/en/':'/';
const file=x=>x?.startsWith('media/'+store+'/')?api+'/media/'+x.split('/').pop():x;
// Retry only this shop's published photo when a mobile connection drops.
const retryImages=new WeakMap();
document.addEventListener('error',event=>{
  const img=event.target;
  if(img?.tagName!=='IMG'||!img.src.startsWith(api+'/media/'))return;
  const src=img.src,prior=retryImages.get(img),count=prior?.src===src?prior.count:0;
  if(count>=2)return;
  retryImages.set(img,{src,count:count+1});
  setTimeout(()=>{
    if(img.isConnected&&img.src===src&&!img.naturalWidth&&img.complete)img.src=src;
  },count?3000:850);
},true);
const cacheKey='shop-catalog-1-'+store,cartKey=qt?'quynh-tho-cart':'minidecor-cart';
const volatile=new Map();
const read=(k,f)=>{if(volatile.has(k))return volatile.get(k);try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));volatile.delete(k)}catch{volatile.set(k,x)}};
const valid=data=>data&&data.shop===store&&Number.isSafeInteger(data.revision)&&data.policy&&Array.isArray(data.products);
const urlFor=(prod,v)=>new URL((en&&(v?.urlEn||prod.urlEn))||v?.url||prod.url||home+(home.includes('?')?'&':'?')+'sp='+encodeURIComponent(prod.id),location.origin);
const linkFor=p=>{const u=new URL(home,location.origin);u.searchParams.set('sp',p.id===first(p.parent)?.id?p.parent:p.id);return u.href};
const cleanPath=s=>s.replace(/\/(index\.html)?$/,'');
const normal=s=>String(s||'').normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d').trim();
const initial=seed[store],cached=read(cacheKey);
const legacyIds=new Set(initial.products.flatMap(p=>p.variants.map(v=>v.id)));
let source=valid(cached)?cached:{...initial,shop:store,revision:0,hidden:[]};
const recipes=new Map(),list=[],byId=id=>list.find(p=>p.id===id)||recipes.get(id);
const product=id=>source.products.find(p=>p.id===id),first=id=>list.find(p=>p.parent===id)||byId(id);
const media=p=>p.images.map(file);
const getName=p=>en&&p.nameEn||p.name;
const design=p=>p.model||p.id;
const modelName=p=>en&&p.modelEn||p.model;
const pad=p=>['TT-MOUSEPAD-V1','GX-MOUSEPAD-V1'].includes(p.parent);
const dim=p=>!pad(p)?'':p.variantSize==='S'?t('20,5 × 24,5 cm','20.5 × 24.5 cm'):t('25,5 × 30,5 cm','25.5 × 30.5 cm');
const magnet=p=>!qt&&/^MD00[1-8]$/.test(p.parent)&&!p.modified;
const family=p=>p.productGroup?list.filter(x=>x.parent===p.parent):magnet(p)?list.filter(magnet):[p];
const short=p=>p.shortName||p.name;
const label=p=>p.variantSize?short(p):p.model==='Mặc định'?p.title:short(p);
// Only change the display caption. Product details, search terms and receipts use the catalog title.
const captions={
  "Kẽm Nhung Loại 1 Lông Dày Mịn (Bó 100 Sợi) - Kẽm Lông Làm Hoa Tulip, Hướng Dương Handmade DIY":'Kẽm nhung loại 1 · Bó 100 sợi',
  "Nhụy hoa thạch cao 1mm dài 5cm, bó 400 sợi làm hoa giấy, hoa kẽm nhung DIY | Store Miu Miu":'Nhụy thạch cao 1 mm · 400 sợi',
  "Chậu Hoa Dạ Lan Hương Kẽm Nhung Handmade 33 Bông Quà Tặng Sinh Nhật 8/3 20/10 20/11 Tết Thỏ Handmade":'Chậu dạ lan hương · 33 bông',
  "Đèn ngủ hoa lan kẽm nhung handmade – Quà tặng sinh nhật, 8/3, 20/10, 20/11, Valentine":'Đèn ngủ hoa lan',
  "Đèn ngủ hoa hướng dương kẽm nhung handmade – Quà tặng sinh nhật, 8/3, 20/10, 20/11, Valentine":'Đèn ngủ hoa hướng dương',
  "Hoa Hướng Dương Kẽm Nhung Handmade Bông Lớn Cầm Tay Kèm Nơ Tag Quà Tặng 20/11 20/10 8/3 Valentine Sinh Nhật":'Hướng dương cầm tay kèm nơ',
  "Combo 15 Cành Hoa Đào Hoa Mai Kẽm Nhung Handmade Trang Trí Tết, Hoa Giả Cắm Bình, Làm Sẵn Hoặc DIY":'Hoa đào, hoa mai · 15 cành',
  "Combo 30 Bông Lúa Kẽm Nhung Handmade, Lúa Vàng Tài Lộc Trang Trí Tết, Làm Sẵn Hoặc Set Nguyên Liệu":'Lúa vàng tài lộc · 30 bông',
  "Móc Treo Vòng Hoa Noel Mini Kẽm Nhung Handmade, Móc Khóa Trang Trí Giáng Sinh, Charm Treo Túi, Set DIY":'Vòng hoa Noel mini treo túi',
  "Combo 12 Cành Hoa Tóc Tiên Kẽm Nhung Handmade, Hoa Giả Cắm Bình Trang Trí":'Hoa tóc tiên · 12 cành',
  "Hoa Ly Kẽm Nhung Handmade 5 Cành, Hoa Lily Trang Trí Tết, Set Nguyên Liệu DIY Hoặc Làm Sẵn":'Hoa ly · 5 cành',
  "Móc Khóa Cây Thông Noel Kẽm Nhung Handmade, Set Nguyên Liệu DIY Giáng Sinh, Charm Treo Túi Xách":'Móc khóa cây thông Noel DIY',
  "Gậy Pháo Hoa Cây Thông Noel Kẽm Nhung Có Đèn LED, Phụ Kiện Chụp Ảnh Giáng Sinh, Set DIY Handmade":'Gậy pháo hoa Noel có đèn LED',
  "Giỏ Đựng Bút Hươu Cao Cổ Handmade Bằng Kẽm Nhung, Ống Cắm Bút Sắt Trang Trí Bàn Học":'Giỏ bút hươu cao cổ',
  "Phôi chậu kẽm nhung mini – 1 phôi":'Phôi chậu mini · 1 phôi',
  "Que Cầm Tay Trái Tim Kẽm Nhung Handmade – Set Nguyên Liệu / Làm Sẵn | Thỏ Handmade":'Que trái tim cầm tay',
  "(Có sẵn sau 1-2 ngày đặt hàng) Combo 70 Hoa Đào/Mai Kẽm Nhung Handmade - Bông Rời 1 Sợi Cao Cấp Decor Cây Tết":'Hoa đào, mai 1 sợi · 70 bông',
  "Chậu Nhựa Tròn Trắng (Kèm Xốp + Cỏ Len) - Chậu Cắm Hoa Kẽm Nhung, Tulip Handmade Decor Bàn Học":'Chậu nhựa trắng kèm xốp và cỏ',
  "Cây mút xốp tròn D40 cắm hoa sáp hoa giấy nhún - phụ kiện hoa, phụ kiện hanmade, làm hoa kẽm nhung":'Mút xốp tròn D40 cắm hoa',
  "Móc Khóa Chậu Xương Rồng Kẽm Nhung Handmade Dây Ngọc Trai, Phụ Kiện Treo Túi Balo Chìa Khóa Mini 4 Màu":'Móc khóa chậu xương rồng',
  "combo quả hồng, quả quất kẽm nhung trang trí Tết – nguyên liệu thủ công handmade decor":'Quả hồng, quất trang trí Tết',
  "Cốt Thân Cây Bonsai Handmade (15cm - 30cm) - Gốc Cây Làm Sẵn Uốn Dáng Nghệ Thuật Làm Đào, Mai, Quất Kẽm Nhung":'Cốt cây bonsai · 15–30 cm',
  "( có làm sẵn) set nguyên liệu đèn lồng con sứa kẽm nhung, đèn lồng trung thu kẽm nhung":'Đèn lồng sứa kẽm nhung',
  "( có làm sẵn ) Set nguyên liệu làm móc khóa Lá cờ Việt Nam bằng kẽm nhung ngày lễ 30/4":'Móc khóa cờ Việt Nam',
  "( Làm sẵn) Hoa Sen khổng lồ làm bằng kẽm nhung, Hoa handmade, đầy đủ màu sắc, kích thước 25x40cm":'Hoa sen lớn · 25 × 40 cm',
  "(Làm sẵn) Set nguyên liệu làm cây thông noel mà xanh kẽm nhung handmade, quà tặng giáng sinh":'Cây thông Noel xanh',
  "Hoa hướng dương khổng lồ bằng kẽm nhung – hoa to 30cm, cao 50cm, decor phòng khách, studio, hoa chụp ảnh kỷ yếu":'Hướng dương lớn · Cao 50 cm',
  "Bình chuông gốm cắm hoa siêu đẹp, cắm hoa kẽm nhung, cành đào đỏ, đa dạng màu sắc":'Bình chuông gốm cắm hoa',
  "(Có làm sẵn) Set nguyên liệu làm bó hoa kẽm nhung để bàn trang trí ngày tết":'Bó hoa để bàn ngày Tết',
  "(Có Nhận Làm sẵn) Set nguyên liệu làm cành quất kẽm nhung, bình hoa đào kẽm nhung, cành lựu kẽm nhung, hoa trang trí tết":'Cành quất, đào, lựu đón Tết',
  "Set nguyên liệu làm cành đào khô bằng kẽm nhung cắm bình, decor phòng khách, cành đào để bàn":'Bộ làm cành đào khô cắm bình',
  "Bình Hoa Nhựa Giả Gốm Decor Bắc Âu - Lọ Cắm Hoa Kẽm Nhung/Hoa Lụa Chống Vỡ, Dáng Bầu Tròn/Cao Sang Trọng (Thỏ Handmade)":'Bình hoa nhựa giả gốm Bắc Âu',
  "Cây Kim Tiền Kẽm Nhung Handmade (Thành Phẩm/Nguyên Liệu) - Chậu Cây Phát Tài Mini Decor Bàn Làm Việc, Quà Tết":'Cây kim tiền · DIY hoặc làm sẵn',
  "Bó Nhụy Hoa Giả Đầu Tròn 2mm (Màu Nhám/Lì) - Nhụy Làm Hoa Kẽm Nhung, Hoa Voan, Kẹp Tóc Handmade (Nhiều Màu)":'Nhụy hoa tròn 2 mm màu lì',
  "Giỏ đựng bút kẽm nhung hài hước, đồ handmade trang trí bàn học bàn làm việc, quà tặng độc lạ":'Giỏ bút ngộ nghĩnh',
  "12 Con giáp làm bằng kẽm nhung, con vật kẽm nhung, đồ chơi handmadee, đồ thủ công, trang trí bàn làm việc":'Bộ sưu tập 12 con giáp',
  "(Có làm sẵn) Set nguyên liệu làm con rắn kẽm nhung, vui nhộn, cute, trang trí ngày tết":'Rắn kẽm nhung vui nhộn',
  "Hoa kẽm nhung cắm bình để bàn, Hoa hướng dương, mẫu đơn, camellia, nón thông, hoa hồng, hoa handmade":'Hoa kẽm nhung cắm bình',
  "Chậu Hoa Mochi Đồng Tiền Kẽm Nhung Handmade 6 Màu, Chậu Hoa Mini Trang Trí Bàn Học Bàn Làm Việc, Quà Tặng Dễ Thương":'Chậu hoa đồng tiền Mochi',
  "Giỏ Hoa Đồng Tiền Kẽm Nhung Handmade – Quà Tặng Sinh Nhật 8/3 20/10 20/11 Valentine":'Giỏ hoa đồng tiền',
  "Giỏ Hoa Ly Kẽm Nhung Handmade Trong Suốt – Quà Tặng Sinh Nhật 8/3 20/10 20/11 Valentine":'Giỏ hoa ly trong suốt',
  "Túi Hoa Kẽm Nhung Handmade 20/10 Trong Suốt Mix Hoa Hướng Dương Hoa Cúc Thỏ Handmade":'Túi hoa hướng dương và cúc',
  "Giỏ Hoa Kẽm Nhung Handmade Trong Suốt Quà Tặng Sinh Nhật 8/3 20/10 20/11 Valentine":'Giỏ hoa kẽm nhung trong suốt',
  "Bộ Nguyên Liệu Làm Đèn Ngủ Hoa Linh Lan 2 Kẽm Nhung DIY, Đèn LED Để Bàn Cắm Điện":'Bộ làm đèn hoa linh lan 2',
  "Combo Quả Hồng / Quất / Cam Kẽm Nhung (Hàng Thành Phẩm) - Phụ Kiện Gắn Cây Bonsai, Treo Cành Đào Mai Decor Tết":'Quả hồng, quất, cam treo cành',
  "(Làm sẵn) Set nguyên liệu làm cây thông noel kẽm nhung handmade,  quà tặng giáng sinh, có hướng dẫn":'Cây thông Noel kẽm nhung',
  "Dây Đèn LED chạy pin 1M, 2M Mini Chống Thấm Nước Trang Trí Đồ Decor, Quà Handmade, Hoa Kẽm Nhung":'Dây đèn LED chạy pin · 1–2 m',
  "Chậu cây kim tiền kẽm nhung mini, nhiều màu sắc – cây phong thủy hút tài lộc, may mắn trang trí bàn làm việc":'Chậu kim tiền mini nhiều màu',
  "Giỏ đựng bút hoa hướng dương kẽm nhung, quà tặng ngày 20/11, bó hoa xoắn, quà tặng lễ cưới":'Giỏ bút hoa hướng dương',
  "(Làm sẵn) Cành Hoa chuông gió cắm bình kẽm nhung làm sẵn, decor, trang trí phòng khách, hoa handmade":'Cành hoa chuông gió',
  "( Có làm sẵn ) Set nguyên liệu làm băng đô cài tóc kẽm nhung, băng đô cài tóc handmade, băng đô tự làm":'Băng đô kẽm nhung',
  "Combo hoa kẽm nhung cắm bình để bàn ( quất, hoa hướng dương, hoa sen, hoa hồng), trang trí phòng khách":'Combo hoa cắm bình để bàn',
  "(có làm sẵn) Hoa kẽm nhung để bàn, hoa lily, hoa hướng dương, cúc đại, tulip, chụp ảnh kỷ yếu, hoa handmade":'Hoa để bàn · Ly, cúc, tulip',
  "(Có làm sẵn) Set nguyên liệu làm KẸP TÓC con rắn kẽm nhung cỡ 6,5cm, kẹp tóc nhiều màu sắc, kẹp tóc cute":'Kẹp tóc rắn · 6,5 cm',
  "(Làm Sẵn) Combo 25/50/100 Hoa Đào/Mai Kẽm Nhung Handmade - Bông Rời 3 Sợi Cao Cấp Decor Cây Tết":'Đào, mai 3 sợi · 25/50/100 bông',
  "(Có làm sẵn) Set nguyên liệu làm Móc Khóa con rắn kẽm nhung, trang trí móc khóa balo, trang trí ngày tết":'Móc khóa rắn kẽm nhung',
  "Móc Khóa Cây Thông Giáng Sinh Kẽm Nhung Handmade (Hàng Làm Sẵn & Set Nguyên Liệu Tự Làm) - Quà Tặng Noel Cute":'Móc khóa cây thông Giáng sinh',
  "( Làm sẵn) combo hoa cắm bình kẽm nhung kèm túi bóng kính, cành lẻ theo mẫu dùng decor phòng,góc làm việc":'Hoa cắm bình kèm túi kính',
  "Hoa handmade, Hoa hồng khổng lồ bằng kẽm nhung, đầy đủ màu sắc, kích thước bông 25cm, cao 50cm":'Hoa hồng lớn · Cao 50 cm',
  "Chậu hoa mini kẽm nhung nhiều mẫu (hoa hồng, tulip, hướng dương) trang trí bàn làm việc, quà tặng handmade":'Chậu hoa mini nhiều mẫu',
  "(Có làm sẵn) Set nguyên liệu làm chậu hoa kẽm nhung để bàn mini, chậu bonsai mini kẽm nhung, đồ thủ công, handmade":'Chậu hoa và bonsai để bàn',
  "Set nguyên liệu làm chậu hoa mini kẽm nhung, bó hoa mini DIY handmade, đồ trang trí để bàn và xe hơi":'Bộ làm chậu và bó hoa mini',
  "giỏ đựng bút hoa kẽm nhung, giỏ đựng bút hoa tuylip, hướng dương, quà tặng 20/11":'Giỏ bút hoa tulip, hướng dương',
  "Móc Khóa Hoạt Hình Vòng Tròn Kẽm Nhung | Thủ Công DIY | Quà Tặng Sinh Nhật Cho Bé":'Móc khóa tròn hoạt hình',
  "Chậu Hoa Mini Kẽm Nhung Đủ Mẫu (Hồng, Tulip, Hướng Dương) | Trang Trí Decor Bàn Làm Việc":'Chậu hoa hồng, tulip, hướng dương',
  "( Làm sẵn) Hoa huệ, hoa lily cắm bình làm bằng kẽm nhung, trang trí phòng khách, hoa handmade":'Hoa huệ, hoa lily cắm bình',
  "Bộ Nguyên Liệu Làm Đèn Ngủ Hoa Linh Lan Nâng Cao Kẽm Nhung DIY, Đèn LED Để Bàn Cắm Điện":'Bộ làm đèn linh lan nâng cao'
};
function cardCaption(title){
  if(qt&&!en&&typeof captions[title]==='string')return captions[title];
  const name=title.replace(/\s+/g,' ').trim();
  if(name.length<=38)return name;
  const clean=name.split(/\s+\|\s+|\s+[-–]\s+|\s*,\s+(?=[^\d])/)[0]
    .replace(/^\(\s*[^)]{1,50}\)\s*/,'').replace(/^set nguyên liệu làm /i,'DIY ')
    .replace(/^nam châm tủ lạnh 3D\s*[–-]?\s*/i,'Nam châm ').trim()||name;
  return clean.length<=42?clean:clean.slice(0,41).replace(/\s+\S*$/,'')+'…';
}
window.shopCardTitle=(id,title)=>{const item=product(id);return esc(cardCaption(item&&esc(getName(item))===title?getName(item):title))};

function flatten(){
  list.length=0;recipes.clear();
  for(const p of source.products){
    for(const v of p.variants){
      const model=en&&v.modelEn||v.model,size=en&&v.sizeEn||v.size;
      const title=getName(p),single=p.variants.length===1;
      const text=[model==='Mặc định'||!model?title:model,size].filter(Boolean).join(' · ');
      list.push({...v,model:v.model,parent:p.id,title,productGroup:single?null:p.id,modified:p.updated,variantSize:size,
        shortName:text,name:single&&text===title?title:title+' · '+text,url:urlFor(p,v).href,
        image:file(v.photo||p.images[0]),images:media(p),video:file(p.video),description:en&&p.descriptionEn||p.description,
        stem:qt&&p.id==='kem-nhung'&&(/^\d+\. /.test(v.model)||v.model.startsWith('100 sợi mix'))});
    }
  }
}
flatten();
function findProduct(href){
  if(!href||href.startsWith('#'))return;
  let u;try{u=new URL(href,location.href)}catch{return}
  if(u.origin!==location.origin)return;
  const id=u.searchParams.get('sp')||u.searchParams.get('san-pham')||u.searchParams.get('product');
  if(id)return first(id);
  if(['/','/en/','/en','/index.html'].includes(u.pathname))return;
  return list.find(x=>cleanPath(new URL(x.url).pathname)===cleanPath(u.pathname));
}
let page=findProduct(location.href);
const current=()=>byId(window.miniSelectedVariant?.id)||page;
const max=id=>{
  const item=byId(id);
  if(!item)return 0;
  return Math.min(item.stock??1000,qt?99:limit(window.miniStockById?.get(id)));
};
const eventTrack=k=>{if(!qt){if(en)window.MiniDecorCart?.track?.(k);else if(typeof track==='function')track(k)}};
const publicStock=id=>byId(id)?.stock;
const legacyLine=x=>list.find(p=>p.parent===x.id&&p.model===x.color&&((product(p.parent)?.variants.filter(v=>v.model===x.color).findIndex(v=>v.id===p.id)??0)===(x.variant||0)));
const onlyKnown=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,n])=>byId(k)&&Number.isSafeInteger(n)&&n>0));
function readCart(){
  const stored=read(cartKey,qt?[]:{});
  if(!qt)return onlyKnown({...read('md-extra-lines',{}),...stored});
  const result={...read('qt-extra-lines',{})};
  for(const line of Array.isArray(stored)?stored:[]){
    const p=legacyLine(line);
    if(!p)continue;
    if(customMix(p)&&!completeMix(line.mix))continue;
    const id=mixedLine(p,line.mix).id;
    result[id]=(result[id]||0)+line.qty;
  }
  return onlyKnown(result);
}
function countNow(){
  const entries=readCart(),n=Object.values(entries).reduce((a,b)=>a+b,0);
  const bottom=!qt&&$id('bottomTotal');
  if(bottom){
    const rows=selection(list,entries,new Set(),unit);
    const {priced,ask}=splitOrder(rows);
    bottom.textContent=money(ask.length&&!priced.length?null:quote(priced).total)+(ask.length&&priced.length?' + '+t('hỏi giá','quote'):'');
  }
  for(const field of document.querySelectorAll(qt?'#count,[data-qt-count]':'#cartCount,#count,#v20CartCount')){
    const text=n>99&&field.id!=='count'?'99+':String(n);
    if(field.textContent!==text)field.textContent=text;
    if(field.hasAttribute('data-qt-count')||field.id==='v20CartCount')field.hidden=n===0;
  }
}
function writeCart(next){
  if(!qt){
    write('md-extra-lines',Object.fromEntries(Object.entries(next).filter(([id])=>!legacyIds.has(id))));
    if(en&&window.MiniDecorCart?.replace)window.MiniDecorCart.replace(next);
    else if(!en&&typeof cart!=='undefined'&&typeof renderCart==='function'){
      cart={...next};renderCart();
    }
    write(cartKey,next);
  }else{
    const prev=read(cartKey,[]),lines=[],extra={};
    for(const [id,n] of Object.entries(next)){
      const p=byId(id);if(!p)continue;
      if(p.mix){lines.push({id:p.parent,color:p.model,variant:0,qty:n,mix:p.mix.slice()});continue}
      const old=typeof byIdQt==='function'?byIdQt(p.parent):null;
      if(!legacyIds.has(id)||!old?.colors?.includes(p.model)){extra[id]=n;continue}
      const variant=product(p.parent).variants.filter(v=>v.model===p.model).findIndex(v=>v.id===p.id);
      const past=prev.filter(x=>legacyLine(x)?.id===id);
      if(past.length&&past.reduce((a,b)=>a+b.qty,0)===n)lines.push(...past);
      else lines.push({id:p.parent,color:p.model,variant,qty:n,...(past[0]?.mix?{mix:past[0].mix}:{})});
    }
    write('qt-extra-lines',extra);write(cartKey,lines);
    if(typeof loadCart==='function'){loadCart();cartCount()}
  }
  countNow();updateDock();
}
const policy=()=>source.policy;
// Domestic shipping uses merchandise at the applicable unit prices, before coupons or percentage discounts.
const freeAbove=p=>Number.isSafeInteger(p.freeAbove)&&p.freeAbove>=0?p.freeAbove:50000;
const inTime=p=>(!p.start||Date.now()>=Date.parse(p.start+':00+07:00'))&&(!p.end||Date.now()<Date.parse(p.end+':00+07:00'));
function quote(rows,deal=null,international=en){
  const p=policy(),count=rows.reduce((n,x)=>n+x.qty,0);
  const stems=rows.reduce((n,x)=>n+(x.stem?x.qty:0),0),wholesale=qt&&stems>=p.wholesaleFrom;
  const subtotal=rows.reduce((n,x)=>n+x.qty*(wholesale&&x.stem?unit({price:Math.round(p.wholesale*(international?.9:1))}):x.price),0);
  const auto=international?0:Math.max(wholesale?10:0,inTime(p)&&count>=p.discountFrom?p.discountPercent:0);
  const voucher=!international&&deal?.valid&&(!deal.expiresAt||Date.now()<deal.expiresAt)?deal.percent:0;
  const rate=Math.max(auto,voucher),discount=Math.round(subtotal*rate/100);
  const shipping=international?null:count&&(!inTime(p)||subtotal<=freeAbove(p))?p.shipping:0;
  return {count,subtotal,discount,shipping,rate,total:subtotal-discount+(shipping||0),wholesale,code:voucher>auto?deal.code:''};
}


function limit(stock) {
  if (stock?.status === 'out_of_stock') return 0;
  const n=stock?.availableUpTo5;
  if(stock?.status==='in_stock'&&!stock.preorder&&Number.isInteger(n)&&n>=0&&n<5)return n;
  return 1000;
}
function selection(products, quantities, excluded, unit) {
  return products.filter(p=>quantities[p.id]>0&&!excluded.has(p.id)).map(p=>({...p,qty:quantities[p.id],price:unit(p)}));
}
function validLines(items, max) {
  return items.length>0 && items.every(p=>Number.isSafeInteger(p.qty)&&p.qty>0&&p.qty<=max(p.id));
}
function orderData(items,id,time) {
  return {id,date:new Date(time+7*3600000).toISOString().slice(0,10),
    items:items.map(p=>({sku:p.id,qty:p.qty,price:p.price,shippingVersion:2}))};
}

// Mini Decor: shared, client-only order image. No customer data is uploaded.
function totals(items,domestic=true){
  const q=quote(items,null,!domestic);
  return domestic?q:{...q,total:null};
}
const fmt=(n,en)=>n.toLocaleString(en?'en-US':'vi-VN')+(en?' VND':'đ');
function wrapped(ctx,text,max){let lines=[],line='';for(const word of String(text||'').split(/\s+/)){let next=line?line+' '+word:word;if(ctx.measureText(next).width>max&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines}
const pictures=new Map();
function billPicture(src){
 if(!src)return Promise.resolve(null);
 if(pictures.has(src))return pictures.get(src);
 const pending=new Promise(resolve=>{
  const image=new Image();
  const finish=result=>{clearTimeout(timer);image.onload=image.onerror=null;resolve(result)};
  const timer=setTimeout(()=>finish(null),2200);
  image.onload=()=>finish(image);
  image.onerror=()=>finish(null);
  image.crossOrigin='anonymous';image.src=src;
 });
 pictures.set(src,pending);
 pending.then(image=>{if(!image)pictures.delete(src)});
 if(pictures.size>32)pictures.delete(pictures.keys().next().value);
 return pending;
}
function prepareBillPictures(items){return Promise.all(items.map(p=>billPicture(previewURL(p.image,160))));}
async function renderBill(items,{en=false,id='',name='',phone='',address='',domestic=!en,quote=null}={}){
 if(!items.length||items.length>100||items.some(p=>!Number.isSafeInteger(p.qty)||p.qty<1||!Number.isSafeInteger(p.price)||p.price<=0))throw Error('Invalid order');
 const t=quote||totals(items,domestic),fmt=quote?quote.format:(n=>n.toLocaleString(en?'en-US':'vi-VN')+(en?' VND':'đ')),c=document.createElement('canvas'),ctx=c.getContext('2d'),tr=(v,e)=>en?e:v;const W=720;
 ctx.font='26px system-ui';const info=[name&&tr('Khách: ','Customer: ')+name,phone&&tr('SĐT: ','Phone: ')+phone,address&&tr('Địa chỉ: ','Address: ')+address].filter(Boolean).flatMap(x=>wrapped(ctx,x,W-64));
 ctx.font='bold 28px system-ui';const lines=items.map(p=>wrapped(ctx,p.name,518));
 const heights=lines.map(l=>Math.max(152,94+l.length*34));c.width=W;c.height=Math.max(960,172+info.length*33+heights.reduce((a,b)=>a+b,0)+338);
 ctx.fillStyle='#fcf8f0';ctx.fillRect(0,0,W,c.height);ctx.fillStyle='#303c2e';ctx.fillRect(0,0,W,100);ctx.fillStyle='#fff';ctx.font='bold 42px system-ui';ctx.fillText(brand.toLocaleUpperCase('vi'),32,48,652);ctx.font='22px system-ui';ctx.fillText(tr('PHIẾU ĐẶT HÀNG • CHỜ XÁC NHẬN','ORDER REQUEST • PENDING CONFIRMATION'),32,80);
 ctx.fillStyle='#303c2e';ctx.font='22px system-ui';ctx.fillText(tr('Mã đơn: ','Order: ')+(id||tr('Bản tạm tính','Estimate')),32,134);ctx.fillText(new Date().toLocaleString(en?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),32,162);
 let y=info.length?202:184;ctx.font='24px system-ui';for(const l of info){ctx.fillText(l,32,y,656);y+=33}
 const photos=await prepareBillPictures(items);
 for(let i=0;i<items.length;i++){const p=items[i],h=heights[i],im=photos[i];ctx.fillStyle=i%2?'#f0ede4':'#fffdf8';ctx.fillRect(20,y,W-40,h-8);ctx.fillStyle='#e9e6dc';ctx.fillRect(32,y+12,120,120);if(im){const k=Math.min(120/im.width,120/im.height);ctx.drawImage(im,32+(120-im.width*k)/2,y+12+(120-im.height*k)/2,im.width*k,im.height*k)}
 ctx.fillStyle='#303c2e';ctx.font='bold 28px system-ui';let yy=y+36;for(const l of lines[i]){ctx.fillText(l,168,yy,520);yy+=34}ctx.font='22px system-ui';ctx.fillText((p.sku||p.id)+'  •  '+tr('SL: ','Qty: ')+p.qty+'  ×  '+fmt(p.price,en),168,yy+6,514);ctx.font='bold 25px system-ui';ctx.fillText(tr('Thành tiền: ','Amount: ')+fmt(p.price*p.qty,en),168,yy+40);y+=h}
 y+=Math.max(12,c.height-y-310);ctx.font='28px system-ui';ctx.fillStyle='#303c2e';
 const row=(label,value)=>{ctx.textAlign='left';ctx.fillText(label,32,y,404);ctx.textAlign='right';ctx.fillText(value,688,y);ctx.textAlign='left';y+=40};
 row(tr('Tiền hàng','Merchandise'),fmt(t.subtotal,en));row(t.label||tr('Giảm giá','Discount'),domestic?(t.discount?'−':'')+fmt(t.discount,en):'—');row(tr('Phí ship SPX','Shipping'),domestic?(t.shipping?fmt(t.shipping,en):tr('Miễn phí','Free')):'To be quoted');ctx.fillStyle='#303c2e';ctx.fillRect(20,y-14,680,72);ctx.fillStyle='white';ctx.font='bold 30px system-ui';ctx.textAlign='left';ctx.fillText(tr('TỔNG THANH TOÁN',quote?'EST. SUBTOTAL':'TOTAL PAYMENT'),32,y+31);ctx.textAlign='right';ctx.fillText(t.total===null?'Pending quote':fmt(t.total,en),688,y+31);ctx.textAlign='left';y+=91;
 ctx.fillStyle='#303c2e';ctx.font='21px system-ui';ctx.fillText(tr('Zalo: 0'+intl.slice(2),'WhatsApp: +'+intl),32,y);ctx.fillText(tr('Đơn chưa xác nhận. Ảnh mang tính minh họa.','Order not confirmed. Images are illustrative.'),32,y+31);
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image unavailable')),'image/png'));
}

const btn=(act,label,cls='',extra='')=>`<button type="button" data-action="${act}" class="${cls}" ${extra}>${label}</button>`;
const icons={
  bill:'M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2z M9 9h6 M9 13h4',
  bag:'M4 7h16l1 14H3z M8 9V6a4 4 0 0 1 8 0v3 M9 14h6 M12 11v6',
  chat:'M21 11A9 8 0 0 1 9 19l-6 2 2-5a9 8 0 1 1 16-5 M8 11h.1 M12 11h.1 M16 11h.1',
  zoom:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M6 10h8 M10 6v8',
  share:'M12 15V2m-5 5 5-5 5 5 M5 10H3v11h18V10h-2',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M8 22h8',
  del:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  close:'M6 6l12 12M18 6 6 18'
};
const icon=k=>`<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const named=label=>`aria-label="${esc(label)}" title="${esc(label)}"`;
const picture=(p,cls='')=>`<img class="${cls}" src="${esc(previewURL(p.image,160))}" alt="${esc(short(p))}" loading="lazy" decoding="async">`;
function makeDialog(cls){
  const d=document.createElement('dialog');d.className='ms '+cls;supportPanel(d);document.body.append(d);
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  return d;
}
const sheet=makeDialog('ms-sheet'), preview=makeDialog('ms-preview'), zoom=makeDialog('ms-zoom');
const body=document.body;
const toast=document.createElement('div');toast.className='ms-toast';toast.setAttribute('role','status');
let toastTimer;
function notify(s,cartShortcut=false){
  const root=[zoom,preview,sheet,detail].find(d=>d.open)||body;
  root.append(toast);toast.textContent=s;
  if(cartShortcut){
    const link=document.createElement('button');
    link.type='button';link.textContent=t('Xem giỏ','View cart');
    link.onclick=()=>{toast.remove();showCart()};
    toast.append(link);
  }
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.remove(),3200);
}
const closeBtn=()=>btn('close',icon('close'),'ms-icon',named(t('Đóng','Close')));
const head=(title,extra='')=>`<div class="ms-head"><h2>${title}</h2>${extra}${closeBtn()}</div>`;
function enlarge(p){
  const photos=[...new Set([p.image,...(p.images||[])])].filter(Boolean);
  zoom.innerHTML=`<div class="ms-panel">${head(esc(short(p)))}<div class="ms-film">${photos.map((x,j)=>`<img src="${esc(x)}" alt="${esc(short(p))}" loading="${j?"lazy":"eager"}" decoding="async">`).join('')}</div><div class="ms-nav">${btn('prev','‹','',named(t('Ảnh trước','Previous photo')))}<span>1 / ${photos.length}</span>${btn('next','›','',named(t('Ảnh sau','Next photo')))}</div></div>`;
  const rail=zoom.querySelector('.ms-film'), counter=zoom.querySelector('.ms-nav span');
  rail.onscroll=()=>counter.textContent=(Math.round(rail.scrollLeft/rail.clientWidth)+1)+' / '+photos.length;
  zoom.onclick=e=>{
    const a=e.target.closest('button')?.dataset.action;
    if(a==='close')zoom.close();
    if(a==='prev'||a==='next')rail.scrollBy({left:(a==='next'?1:-1)*rail.clientWidth,behavior:'smooth'});
  };
  zoom.showModal();
}
let mode='cart', focusItem, values={}, multi=false, coupon=null, timer, checking=false;
const ignored=new Set(), none=new Set();
const active=()=>mode==='cart'?ignored:none;
const items=()=>chosenLines();
const sum=rows=>quote(rows,coupon,en);
const totalName=t('Tổng thanh toán',usd?'Est. subtotal (USD)':'Subtotal');
const rateName=q=>q.code?`Voucher ${esc(q.code)} (−${q.rate}%)`:t('Giảm giá','Discount')+(q.rate?' '+q.rate+'%':'');
const title=()=>mode==='cart'?t('Giỏ hàng','Your cart'):mode==='add'?t('Thêm vào giỏ','Add to cart'):t('Mua ngay','Buy now');
function stock(p){
  const n=publicStock(p.id);
  if(n!=null)return n>0?t('Còn hàng','In stock'):t('Hết hàng','Sold out');
  const s=window.miniStockById?.get(p.id);
  return !max(p.id)?t('Hết hàng','Sold out'):s?.status==='preorder'?t('Đặt trước','Preorder'):
    s?.status==='in_stock'?(max(p.id)<5?t('Còn ','Only ')+max(p.id)+t(' sản phẩm',' left'):t('Còn hàng','In stock')):t('Shop xác nhận tồn kho','Stock to be confirmed');
}
function cartName(p){
  return short(p)===p.title?p.title:p.title+' · '+short(p);
}
function step(p){
  const k=p.id, v=values[k]||0;
  return `<div class="ms-step" data-step="${k}">${btn('minus','−','',named(t('Giảm ','Decrease ')+(mode==='cart'?cartName(p):short(p))))}<input type="text" inputmode="numeric" maxlength="4" value="${v}" ${named(t('Số lượng ','Quantity ')+(mode==='cart'?cartName(p):short(p)))}>${btn('plus','+','',named(t('Tăng ','Increase ')+(mode==='cart'?cartName(p):short(p))))}</div>`;
}
function row(p,selectable){
  const k=p.id;
  return `<div class="ms-row" data-item="${k}">${selectable?`<input type="checkbox" data-check="${k}" ${named(t('Chọn ','Select ')+(mode==='cart'?cartName(p):short(p)))} ${ignored.has(k)?'':'checked'}>`:''}
    ${btn('zoom',picture(p),'ms-thumb',named(t('Phóng to ','Zoom ')+(mode==='cart'?cartName(p):short(p))))}
    <div class="ms-line"><strong>${esc(p.title)}</strong>${short(p)===p.title?'':`<span class="ms-cart-option">${esc(short(p))}</span>`}<small>${esc(p.sku)} · ${p.price==null?t('Hỏi giá','Ask shop'):money(unit(p))} · ${stock(p)}</small><div class="ms-between">${step(p)}<b data-line="${k}"></b></div></div>
    ${btn('remove',icon('del'),'ms-icon',named(t('Xóa ','Remove ')+(mode==='cart'?cartName(p):short(p))))}</div>`;
}
function cartRows(){
  const rows=allLines().filter(p=>values[p.id]);
  if(!rows.length)return `<div class="ms-empty">${icon('bag')}<strong>${t('Giỏ hàng đang trống','Your cart is empty')}</strong><a href="${home}">${t('Xem sản phẩm','Shop all')} →</a></div>`;
  return `<div class="ms-between ms-all"><label><input type="checkbox" data-all> ${t('Chọn tất cả','Select all')} (${rows.length})</label>${btn('close',t('Mua thêm','Shop more'),'ms-text')}</div>${rows.map(p=>row(p,true)).join('')}`;
}
function mount(){
  sheet.classList.toggle('form-picker',mode!=='cart');
  sheet.classList.toggle('sku-mode',multi);
  sheet.setAttribute('aria-label',mode==='cart'?title():title()+' · '+focusItem.title);
  sheet.innerHTML=`<div class="ms-panel">${mode!=='cart'?'<div class="form-preview"></div>':head(title(),'')}
   <div class="ms-scroll">
    <div class="ms-contents"></div>
    <div class="ms-checkout">
     <div class="ms-inquiry" hidden></div>
     <div class="ms-add-on" hidden></div>
     <div class="ms-deals"></div>
     ${en?'':`<form class="ms-code"><input type="text" aria-label="Mã giảm giá" placeholder="Nhập mã giảm giá" maxlength="32" autocapitalize="characters" autocomplete="off"><button type="submit">Áp dụng</button></form><div role="status" class="ms-response"></div>`}
     <div class="ms-breakdown"></div>
     ${en?'<div class="ms-destination"><label>Shipping destination</label></div>':''}
     <details class="ms-details"><summary>${t('Thông tin nhận hàng','Delivery details')} <small>(${t('không bắt buộc','optional')})</small></summary>
       <input name="name" maxlength="80" autocomplete="name" placeholder="${t('Họ và tên','Your name')}">
       <input name="phone" maxlength="22" type="tel" autocomplete="tel" placeholder="${t('Số điện thoại','Phone number')}">
       <input name="address" maxlength="180" autocomplete="street-address" placeholder="${t('Địa chỉ giao hàng','Address and country')}">
       <small>${t('Thông tin chỉ hiển thị trên bill và nội dung bạn chia sẻ.','Details only appear on the bill and in the message you share.')}</small>
     </details>
     ${contactNumber()}
     <div class="ms-between ms-support">

       ${en?`<a data-chat="whatsapp" href="${wa}" target="_blank" rel="noopener">WhatsApp ↗</a>`:''}
       ${btn('copy',t('Sao chép đơn','Copy order'),'ms-text')}</div>
     <small>${t('Sao chép đơn, tìm số shop trên Zalo rồi dán đơn vào tin nhắn.','Tap WhatsApp to prepare your shipping request.')}</small>
    </div>
   </div>
   <div class="ms-foot">
    ${mode==='cart'?'':'<div class="form-quantity ms-between"></div>'}
    <div class="ms-extra-saving" hidden></div>
    <div class="ms-sum" aria-live="polite"></div><div class="ms-warn" role="alert"></div>
    <div class="ms-actions">
      ${mode==='cart'?'':btn('save',t('Thêm vào giỏ','Add to cart'),'ms-alt')+btn('review',mode==='add'?t('Thêm và xem giỏ','Add & view cart'):t('Xem đơn','Review order'),'ms-main')}
      ${btn('bill',icon('bill')+t('Tạo ảnh bill','Create bill'),'ms-main')}</div>
   </div></div>`;
  if(en){
    const original=$id('intlCountry');
    const field=original?original.cloneNode(true):document.createElement('input');
    field.id='msCountry';field.setAttribute('aria-label','Shipping destination');
    if(original)field.value=original.value;
    find('.ms-destination label').append(field);
    const extra=document.createElement('input');
    extra.maxLength=80;extra.placeholder='Enter country or territory';
    extra.hidden=field.value!=='OTHER';field.onchange=()=>{extra.hidden=field.value!=='OTHER'};
    find('.ms-destination').append(extra);
  }
  if(!en){
    const form=find('.ms-code');form.onsubmit=applyCoupon;
    form.querySelector('input').oninput=()=>{find('.ms-response').textContent='';refresh()};
    if(coupon)form.querySelector('input').value=coupon.code;
  }
  repaint();
  if(!sheet.open)sheet.showModal();
  find('.ms-scroll').scrollTop=0;
}
const find=sel=>sheet.querySelector(sel);
function repaint(){
  const scroller=find('.ms-scroll'),position=scroller.scrollTop;
  const contents=find('.ms-contents');
  contents.innerHTML=mode==='cart'?cartRows():choices();
  if(mode!=='cart'){
    find('.form-preview').replaceChildren(contents.querySelector('.ms-selected'));
    find('.form-quantity').hidden=multi;
    if(!multi)find('.form-quantity').innerHTML=`<b>${t('Số lượng','Quantity')}</b>${step(focusItem)}`;
    scroller.scrollTop=position;
  }
  refresh();
}
// Quote-only items remain checked, but never count towards shipping, discount tiers or the bill.
function splitOrder(selected){
  const priced=[],ask=[];
  for(const line of selected)(byId(line.id)?.price==null?ask:priced).push(line);
  return {priced,ask};
}
function askMessage(ask){
  if(!validLines(ask,max))return null;
  return {message:[t('Nhờ shop báo giá','Please quote'),...ask.map(p=>cartName(p)+' × '+p.qty)].join('\n')};
}
function renderInquiry(ask,mixed,checkout){
  const panel=find('.ms-inquiry');
  panel.hidden=!mixed||!checkout;
  if(panel.hidden){panel.replaceChildren();return}
  const count=ask.reduce((n,p)=>n+p.qty,0);
  panel.innerHTML=`<strong>${t(count+' món chờ báo giá',count+' awaiting a quote')}</strong>
    <span>${ask.map(x=>esc(cardCaption(x.title))+' × '+x.qty).join(' · ')}</span>
    <small>${t('Các món này chưa tính vào bill và ưu đãi.','These items are excluded from your bill and offers.')}</small>
    ${btn('request',t('Sao chép để hỏi giá','Copy quote request'),'ms-ask',checking||!validLines(ask,max)?'disabled':'')}`;
}
function refresh(){
  if(!find('.ms-contents'))return;
  if(coupon?.expiresAt&&coupon.expiresAt<=Date.now())coupon=null;
  const selected=billedLines(),{priced,ask}=splitOrder(selected);
  const mixed=ask.length>0&&priced.length>0,inquiry=ask.length>0&&!priced.length;
  const rows=inquiry?ask:priced,q=sum(priced),empty=mode==='cart'&&!Object.keys(values).length;
  const incomplete=missingMix(),valid=validLines(rows,max)&&!incomplete;
  for(const link of sheet.querySelectorAll('[data-chat]'))link.setAttribute('aria-disabled',String(!valid||checking));
  find('.ms-foot').hidden=empty;
  const checkout=mode==='cart'||reviewing;
  find('.ms-checkout').hidden=empty||!checkout;
  renderInquiry(ask,mixed,checkout);
  find('.ms-code')?.toggleAttribute('hidden',inquiry);
  find('.ms-response')?.toggleAttribute('hidden',inquiry);
  find('[data-action="copy"]').hidden=inquiry;
  find('[data-action="copy"]').textContent=mixed?t('Sao chép đơn đã có giá','Copy priced items'):t('Sao chép đơn','Copy order');
  find('.ms-support+small').hidden=inquiry;
  find('.ms-details').hidden=inquiry;
  if(mode!=='cart'){
    find('[data-action="review"]').hidden=reviewing;
    find('[data-action="review"]').disabled=!valid||checking;
  }
  const check=find('[data-all]');
  if(check){
    check.checked=selected.length===Object.keys(values).length;
    check.indeterminate=!!selected.length&&!check.checked;
  }
  for(const box of sheet.querySelectorAll('[data-step]')){
    const id=box.dataset.step, n=values[id]||0, field=box.querySelector('input');
    if(field!==document.activeElement)field.value=n;
    box.firstElementChild.disabled=n<=(multi?0:1);
    if(multi){
      const card=box.closest('.sku-choice'),p=byId(id);
      field.disabled=!max(id)&&!n;
      card.classList.toggle('picked',n>0);
      card.querySelector('[data-action="pick"]').disabled=n>=max(id);
      const amount=p.stem&&q.wholesale?money(unit({price:Math.round(policy().wholesale*(en?.9:1))})):priceLabel(p);
      const amountNode=card.querySelector('.sku-price');
      const label=max(id)?amount:t('Hết hàng','Sold out');
      if(amountNode.innerHTML!==label)amountNode.innerHTML=label;
    }
    box.lastElementChild.disabled=n>=max(id);
    box.closest('.ms-row')?.classList.toggle('ms-off',active().has(id));
  }
  for(const b of sheet.querySelectorAll('[data-line]')){
    const p=byId(b.dataset.line),unitPrice=q.wholesale&&p.stem?unit({price:Math.round(policy().wholesale*(en?.9:1))}):unit(p);
    b.textContent=p.price==null?t('Hỏi giá','Ask shop'):money((values[p.id]||0)*unitPrice);
    const info=b.closest('.ms-row')?.querySelector('.ms-line small');
    if(info&&p.stem)info.textContent=p.sku+' · '+money(unitPrice)+' · '+stock(p);
  }
  const warning=incomplete?t('Chọn đủ 100 sợi để tạo bó mix.','Select exactly 100 stems.') : !rows.length?(multi?'':t('Chọn sản phẩm để tạo bill.','Select items to create a bill.')):!valid?t('Không đủ hàng. Kiểm tra lại số lượng.','Check quantities. Some items are unavailable.'):'';
  find('.ms-warn').textContent=warning;
  find('.ms-sum').innerHTML=`<div>${totalName} <span>(${q.count} ${t('món',q.count===1?'item':'items')})</span><small>${en?'Shipping excluded':q.count&&!q.shipping?'Đã miễn ship SPX':q.count?'Đã gồm '+money(q.shipping)+' phí ship SPX':''}</small></div><strong>${money(q.total)}</strong>`;
  if(mode!=='cart')updatePicker(q);
  const line=(k,v)=>`<div class="ms-between"><span>${k}</span><b>${v}</b></div>`;
  const suggestion=find('.ms-extra-saving');
  suggestion.hidden=true;
  suggestion.replaceChildren();
  const offerHere=mode==='buy'&&!reviewing&&valid&&rows.length===1&&rows[0].id===focusItem.id;
  const hasOffer=displayAddOn(priced,q,valid&&!checking);
  find('.ms-deals').innerHTML=inquiry||mode==='add'?'':incentives(rows,q,offerHere?suggestion:null,hasOffer);
  if(mixed){
    const note=document.createElement('small');
    note.className='ms-quote-note';
    const count=ask.reduce((n,x)=>n+x.qty,0);
    note.textContent=t('Chưa tính '+count+' món hỏi giá',count+' awaiting a quote');
    find('.ms-sum>div').append(note);
  }
  if(inquiry)find('.ms-sum').innerHTML='<strong>'+t('Liên hệ shop để báo giá','Ask for a quote')+'</strong>';
  find('.ms-breakdown').innerHTML=line(t('Tiền hàng','Merchandise'),money(q.subtotal))+
    (en||!q.discount?'':line(rateName(q),'−'+money(q.discount)))+
    line(t('Phí ship SPX','Shipping'),en?'To be quoted':q.shipping?money(q.shipping):q.count?'Miễn phí':'—');
  if(!en){
    const value=find('.ms-code input').value.trim().toUpperCase();
    const reset=coupon&&coupon.code===value;
    const button=find('.ms-code button');
    button.textContent=checking?'Đang kiểm tra…':reset?'Bỏ mã':'Áp dụng';
    button.disabled=checking;
    if(reset)find('.ms-response').textContent=q.code?`Đã áp dụng mã giảm ${q.rate}%.`:`Đã giữ ưu đãi ${q.rate}% tốt hơn hoặc bằng mã. Không cộng dồn.`;
  }
  for(const b of sheet.querySelectorAll('[data-action="save"],[data-action="bill"],[data-action="copy"]'))b.disabled=!valid||checking;
  find('.ms-breakdown').hidden=inquiry;
  find('[data-action="bill"]').hidden=inquiry||!checkout;
  if(find('.ms-request'))find('.ms-request').remove();
  if(inquiry&&checkout)find('.ms-actions').insertAdjacentHTML('beforeend',btn('request',t('Sao chép để hỏi giá','Copy quote request'),'ms-main ms-request',valid&&!checking?'':'disabled'));
}
function start(p,action,explicit=false){
  if(action!=='cart'&&!p)return;
  reviewing=false;selectedOnly=false;skuQuery='';
  pickerStart=p?.id||'';
  mixIndex=0;mixParts=stemColors().map(()=>0);
  mode=action;multi=mode!=='cart'&&family(p).length>1;focusItem=p;
  if(mode==='cart'){
    values=readCart();
    for(const key of ignored)if(!values[key])ignored.delete(key);
    for(const key of Object.keys(values))if(!max(key))ignored.add(key);
  }else values=max(p.id)&&(!multi||explicit||magnet(p))?{[p.id]:1}:{};
  mount();
  if(multi&&(explicit||magnet(p)))revealSku(p.id);
}
function setQty(id,n){
  const minimum=multi?0:1;
  if(multi&&byId(id))focusItem=byId(id);
  if(n>max(id))notify(t('Đã đạt giới hạn số lượng khả dụng.','Maximum available quantity reached.'));
  const next=Math.min(max(id),Math.max(minimum,Math.floor(n)));
  if(next)values[id]=next;
  else if(mode!=='cart')delete values[id];
  if(mode==='cart')writeCart(values);
  refresh();
}
function pick(p){
  if(!p||!max(p.id))return;
  setQty(p.id,(values[p.id]||0)+1);
}
function added(rows,viewCart=false){
  const next=readCart();
  for(const p of rows){
    next[p.id]=(next[p.id]||0)+p.qty;
    if(next[p.id]>max(p.id)){
      notify(short(p)+' · '+t('Vượt tồn kho khi cộng với giỏ.','Exceeds stock with cart.'));
      return false;
    }
  }
  for(const p of rows)ignored.delete(p.id);
  writeCart(next);eventTrack('add_cart');recordInterest(rows);
  if(sheet.open)sheet.close();
  if(detail.open)detail.close();
  if(viewCart)showCart();
  else{
    const n=rows.reduce((a,x)=>a+x.qty,0);
    notify(t('Đã thêm '+n+' sản phẩm',n+' added to cart'),true);
  }
  return true;
}
function save(viewCart=false){
  const fields=[...sheet.querySelectorAll('.ms-details input')].map(x=>x.value);
  const expanded=find('.ms-details').open;
  const rows=items();
  if(missingMix()||!validLines(rows,max))return refresh();
  if(added(rows,viewCart)&&viewCart){
    for(const [i,x] of [...sheet.querySelectorAll('.ms-details input')].entries())x.value=fields[i];
    find('.ms-details').open=expanded;
  }
}
async function applyCoupon(e){
  e.preventDefault();
  if(checking)return;
  const input=find('.ms-code input'), code=input.value.trim().toUpperCase(), reply=find('.ms-response');
  if(code===coupon?.code){coupon=null;input.value='';reply.textContent='';clearTimeout(timer);return refresh()}
  if(!/^[A-Z0-9_-]{3,32}$/.test(code)){reply.textContent='Nhập mã từ 3 đến 32 ký tự.';return input.focus()}
  checking=true;refresh();
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const r=await fetch(api+'/coupon',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code}),signal:controller.signal});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(!input.isConnected||input.value.trim().toUpperCase()!==code)return;
    if(!data.valid||data.code!==code||!Number.isInteger(data.percent)||data.percent<1||data.percent>100){
      reply.textContent='Mã không hợp lệ hoặc đã hết hạn.';return;
    }
    coupon=data;input.value=code;clearTimeout(timer);
    if(coupon.expiresAt)timer=setTimeout(expire,Math.min(2e9,Math.max(1,coupon.expiresAt-Date.now())));
  }catch{reply.textContent='Chưa kiểm tra được mã. Vui lòng thử lại.'}
  finally{clearTimeout(timeout);checking=false;refresh()}
}
function expire(){
  if(!coupon?.expiresAt)return;
  if(coupon.expiresAt>Date.now()){timer=setTimeout(expire,Math.min(2e9,coupon.expiresAt-Date.now()));return}
  coupon=null;refresh();if(sheet.open)notify('Mã đã hết hạn. Đã cập nhật tổng tiền.');
}


let lastSignature, lastId, billUrl, busy=false;
function order(){
  const {priced:rows,ask}=splitOrder(billedLines()),q=sum(rows);
  if(!rows.length&&ask.length&&!checking)return askMessage(ask);
  if(missingMix()||!validLines(rows,max)||checking){refresh();return null}
  const input=find('[name="phone"]'), name=find('[name="name"]').value.trim(), address=find('[name="address"]').value.trim();
  const field=find('#msCountry');
  const destination=field?.value==='OTHER'?find('.ms-destination>input').value.trim():field?.value?(field.selectedOptions?.[0].textContent||field.value.trim()):'';
  const tel=input.value.replace(/[\s().-]/g,'');
  if(tel&&!(en?/^\+?\d{6,15}$/:/^(?:\+84|0)\d{9}$/).test(tel)){
    find('details').open=true;input.focus();notify(t('Kiểm tra lại số điện thoại.','Check the phone number.'));return null;
  }
  const now=Date.now(), signature=JSON.stringify([rows.map(p=>[p.id,p.qty]),q.total,q.code,name,tel,address,destination,Math.floor((now+25200000)/86400000)]);
  if(signature!==lastSignature){
    lastSignature=signature;
    const tag=Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>n.toString(16).padStart(2,'0')).join('');
    lastId=((qt?'QT-':'MD-')+now.toString(36)+'-'+tag).toUpperCase();
  }
  const id=lastId;
  const data=orderData(rows,id,now);
  const legacyOK=!qt&&!en&&typeof OrderCore!=='undefined'&&OrderCore.valid(data)&&OrderCore.calc(data.items).total===q.total;
  const message=[t('ĐƠN HÀNG '+brand.toUpperCase(),brand+' · ORDER REQUEST'),id,name,tel,address,
    ...rows.map(p=>`${p.sku} · ${p.name} × ${p.qty} = ${money(p.price*p.qty)}`),
    t('Tiền hàng ','Merchandise ')+money(q.subtotal),
    q.discount&&`${rateName(q)} −${money(q.discount)}`,
    en?(destination?'Please quote shipping to '+destination+'.':'Please quote international shipping.'):'SPX '+(q.shipping?money(q.shipping):'miễn phí'),
    totalName+' '+money(q.total),
    legacyOK&&!q.code?'MDORDER:'+btoa(JSON.stringify(data)):''
  ].filter(Boolean).join('\n');
  return {rows,q,id,name,phone:tel,address:[address,destination].filter(Boolean).join(', '),message};
}
async function copyText(s,success,isOrder=false){
  try{
    await navigator.clipboard.writeText(s);
    if(isOrder)eventTrack('copy_order');
    notify(success);
  }catch{
    const host=preview.open?preview:sheet.open?sheet:null;
    if(!host)return window.prompt(t('Sao chép nội dung','Copy this text'),s);
    let area=host.querySelector('textarea');
    if(!area){area=document.createElement('textarea');area.readOnly=true;host.querySelector('.ms-scroll').prepend(area)}
    area.value=s;area.focus();area.select();
    notify(t('Nhấn giữ để sao chép.','Select and copy the text.'));
  }
}
const copyMessage=o=>o&&copyText(o.message,t('Đã sao chép đơn. Dán vào chat với shop nhé!','Order copied. Paste it into chat.'),true);
function copyImage(blob){
  return navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
    .then(()=>notify(t('Đã sao chép ảnh. Mở Zalo và dán vào chat.','Image copied. Paste it into chat.')))
    .catch(()=>notify(t('Trình duyệt không cho sao chép ảnh. Bạn có thể tải ảnh.','Copy unavailable. Download the image instead.')));
}
async function createBill(){
  if(busy)return;
  const o=order();if(!o?.rows)return;
  const {q,id,rows}=o, b=find('[data-action="bill"]'), original=b.innerHTML;
  busy=true;b.disabled=true;b.textContent=t('Đang tạo…','Creating…');
  try{
    const blob=await renderBill(rows,{...o,en,quote:{...q,label:rateName(q),format:money}});
    if(!sheet.open||!b.isConnected||order()?.id!==id)return;
    const filename=(qt?'Quynh-Tho-':'Mini-Decor-')+id+'.png', file=typeof File==='function'?new File([blob],filename,{type:'image/png'}):null;
    let canShare=false;
    try{canShare=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}))}catch{}
    const canCopy=typeof ClipboardItem!=='undefined'&&navigator.clipboard?.write&&(!ClipboardItem.supports||ClipboardItem.supports('image/png'));
    billUrl=URL.createObjectURL(blob);
    const primary=canShare?'share':canCopy?'image':'text';
    const button=(key,label)=>btn(key,(key==='share'?icon('share'):'')+label,key===primary?'ms-main':'');
    const tip=canShare?t('Chọn Zalo rồi chọn '+brand+' và nhấn Gửi.','Choose WhatsApp, then select '+brand+' and send.'):
      canCopy?t('Sao chép ảnh, mở Zalo rồi dán vào chat với shop.','Copy the image and paste it into WhatsApp.'):
      t('Sao chép đơn để dán vào Zalo hoặc tải ảnh bill.','Copy your order into WhatsApp or download the bill.');
    preview.innerHTML=`<div class="ms-panel">${head(t('Ảnh bill','Order image'))}
      <div class="ms-scroll"><img class="ms-bill-img" src="${billUrl}" alt="${esc(id)} · ${money(q.total)}"></div>
      <div class="ms-foot">
       <div class="ms-between"><b>${totalName}</b><strong>${money(q.total)}</strong></div>
       <small>${tip}</small>
       <div class="ms-share">
        ${canShare?button('share',t('Chia sẻ ảnh bill','Share bill')):''}
        ${canCopy?button('image',t('Sao chép ảnh','Copy image')):''}
        ${button('text',t('Sao chép đơn','Copy order'))}
        <a href="${billUrl}" download="${filename}">${t('Tải ảnh bill','Download bill')}</a>
       ${en?`<a class="ms-chat" href="${wa}" data-via="whatsapp" target="_blank" rel="noopener">WhatsApp ↗</a>`:''}

        ${btn('number',en?'+'+intl:phone,'',named(t('Sao chép số shop','Copy shop number')))}
       </div>
      </div></div>`;
    preview.onclick=async e=>{
      const link=e.target.closest('a[data-via]');
      if(link){
        eventTrack(link.dataset.via);
        if(link.dataset.via==='whatsapp')link.href=wa+'?text='+encodeURIComponent(o.message);
        return;
      }
      switch(e.target.closest('button')?.dataset.action){
        case 'close':preview.close();break;
        case 'image':await copyImage(blob);break;
        case 'number':await copyText(en?'+'+intl:phone,t('Đã sao chép số shop','Shop number copied'));break;
        case 'text':await copyMessage(o);break;
        case 'share':
          try{await navigator.share({files:[file],title:brand})}
          catch(err){if(err.name!=='AbortError')notify(t('Chưa chia sẻ được. Hãy sao chép hoặc tải ảnh.','Unable to share. Copy or download the image.'))}
          break;
      }
    };
    preview.showModal();
  }catch{notify(t('Chưa tạo được ảnh. Vui lòng sao chép đơn hoặc thử lại.','Image unavailable. Copy your order or try again.'))}
  finally{busy=false;b.innerHTML=original;refresh()}
}
preview.addEventListener('close',()=>{
  const url=billUrl;
  preview.replaceChildren();preview.onclick=null;setTimeout(()=>URL.revokeObjectURL(url),60000);
});
sheet.addEventListener('focusin',e=>{
  if(e.target.matches('.ms-step input'))e.target.select();
});
sheet.oninput=e=>{
  if(e.target.hasAttribute('data-find-sku')){skuQuery=e.target.value;selectedOnly=false;filterSkus();return}
  if(e.target.hasAttribute('data-parts')){
    const field=e.target;
    field.value=field.value.replace(/\D/g,'').slice(0,3);
    if(!field.value){mixParts[mixIndex]=0;refresh();return}
    const n=+field.value;setMix(n);
    find('[data-parts]').focus({preventScroll:true});return;
  }
  const step=e.target.closest('[data-step]');
  if(!step)return;
  const field=e.target;
  field.value=field.value.replace(/\D/g,'').slice(0,4);
  if(field.value){
    setQty(step.dataset.step,Number(field.value));
    field.value=values[step.dataset.step]||0;
  }
};
sheet.addEventListener('focusout',e=>{
  const box=e.target.closest('[data-step]');
  if(box&&e.target.matches('input'))e.target.value=values[box.dataset.step]||0;
});
sheet.onchange=e=>{
  const f=e.target;
  if(f.closest('.ms-add-on')&&f.matches('select')){
    const {priced}=splitOrder(billedLines());
    displayAddOn(priced,sum(priced),!checking&&validLines(priced,max),f.value);
    find('.ms-add-on select')?.focus({preventScroll:true});
    return;
  }
  if(f.dataset.check){
    if(f.checked)ignored.delete(f.dataset.check);else ignored.add(f.dataset.check);refresh();
  }else if(f.hasAttribute('data-all')){
    ignored.clear();
    for(const id of Object.keys(values))if(!f.checked||!max(id))ignored.add(id);
    repaint();
  }
};
sheet.onclick=e=>{
  const b=e.target.closest('button');
  const channel=e.target.closest('[data-chat]');
  if(channel){
    const o=order();
    if(!o){e.preventDefault();return}
    eventTrack(channel.dataset.chat);
    channel.href=wa+'?text='+encodeURIComponent(o.message);
    return;
  }
  if(!b||b.disabled)return;
  const id=b.closest('[data-step]')?.dataset.step||b.closest('[data-item]')?.dataset.item;
  const p=byId(id);
  switch(b.dataset.action){
    case 'close':sheet.close();break;
    case 'zoom':enlarge(p);break;
    case 'details':if(detail.open)detail.close();moreInfo(byId(id)||focusItem,true);break;
    case 'request':{
      const o=askMessage(splitOrder(billedLines()).ask);
      if(o&&!checking)copyText(o.message,t('Đã sao chép yêu cầu báo giá.','Quote request copied.'));
      break;
    }
    case 'add-offer':applyAddOn(b);break;
    case 'pick':pick(p);break;
    case 'selected':selectedOnly=!selectedOnly;filterSkus();break;
    case 'review':
      if(mode==='add'){save(true);break}
      reviewing=true;refresh();find('.ms-checkout').scrollIntoView({block:'start'});break;
    case 'mix-color':mixIndex=Number(b.dataset.slot);repaint();break;
    case 'mix-reset':mixParts.fill(0);setMix(0);break;
    case 'fill-mix':setMix(100);break;
    case 'fewer':setMix(mixParts[mixIndex]-1);break;
    case 'more':setMix(mixParts[mixIndex]+1);break;
    case 'plus':case 'another':{const key=mode!=='cart'&&p?.sourceId||id;setQty(key,(values[key]||0)+1);break}
    case 'minus':setQty(id,(values[id]||0)-1);break;
    case 'remove':
      delete values[id];
      if(mode==='cart'){ignored.delete(id);writeCart(values)}
      repaint();break;
    case 'cart':start(null,'cart');break;
    case 'save':save();break;
    case 'bill':createBill();break;
    case 'copy':copyMessage(order());break;
  }
};


const buy=p=>start(p,'buy');
function add(p){
  if(!p)return;
  if(!p.productGroup&&!customMix(p)&&p.price!=null&&max(p.id))added([{...p,qty:1}]);
  else start(p,'add');
}
const showCart=()=>start(null,'cart');
function cardPrice(p){
  const prices=(p.productGroup?family(p):[p]).map(unit);
  const a=Math.min(...prices),b=Math.max(...prices);
  return (a===b?'':t('Từ ','From '))+money(a);
}
function decorate(actions,p){
  const price=actions.parentElement.querySelector('.v19-product .v19-price');
  if(price)price.textContent=cardPrice(p);
  const q=actions.querySelector('.v19-quick'),a=actions.querySelector('.v19-add');
  q.textContent=t('Mua ngay','Buy now');q.disabled=family(p).every(x=>!max(x.id));
  a.innerHTML=icon('bag');
  a.title=t('Thêm vào giỏ','Add to cart');a.setAttribute('aria-label',a.title+' · '+short(p));
  a.disabled=family(p).every(x=>!max(x.id));
  q.onclick=()=>buy(p);a.onclick=()=>add(p);
}
let dock,offer;
function updateDock(){
  if(!dock)return;
  const p=current();if(!p)return;
  dock.querySelector('b').textContent=money(unit(p));
  dock.querySelector('i').textContent=Object.values(readCart()).reduce((a,b)=>a+b,0)||'';
  dock.querySelector('[data-action="buy"]').disabled=family(p).every(x=>!max(x.id));
  dock.querySelector('[data-action="add"]').disabled=dock.querySelector('[data-action="buy"]').disabled;
  const q=quote([{qty:1,price:unit(p)}],null,en);
  if(en){
    const price=document.querySelector('.layout .price');
    if(price)price.textContent=money(unit(p))+' estimated';
  }
  offer.querySelector('span').textContent=en?'Shipping quoted separately':`1 món · ${q.shipping?'Gồm phí ship':'Miễn ship'} · ${money(q.total)}`;
}
function productTools(){
  body.classList.add('ms-product');
  dock=document.createElement('div');dock.className='ms ms-dock';
  dock.innerHTML=`<div>
    ${btn('cart',icon('bag')+`<i></i>`+t('Giỏ','Cart'))}
    ${btn('add',icon('bag')+t('Thêm vào giỏ','Add to cart'),'ms-alt')}
    ${btn('buy',t('Mua ngay','Buy now')+'<b></b>','ms-main')}
  </div>`;
  body.append(dock);
  offer=document.createElement('div');offer.className='ms ms-inline';
  offer.innerHTML=`<div><strong>${offerLine()}</strong><span></span></div>${btn('share',icon('share'),'ms-icon',named(t('Chia sẻ sản phẩm','Share product')))}`;
  document.querySelector(en?'.layout .price':'.detail-layout .price-large')?.after(offer);
  offer.querySelector('button').onclick=async()=>{
    const p=current(),url=linkFor(p);
    if(navigator.share)try{await navigator.share({title:p.name,url});return}catch(err){if(err.name==='AbortError')return}
    await copyText(url,t('Đã sao chép liên kết sản phẩm','Product link copied'));
  };
  dock.onclick=e=>{
    const a=e.target.closest('button')?.dataset.action;
    if(a==='cart')showCart();
    if(a==='add')add(current());
    if(a==='buy')buy(current());
  };
  window.addEventListener('mini:variant',updateDock);
  const count=$id(en?'cartCount':'count');
  if(count)new MutationObserver(updateDock).observe(count,{childList:true,subtree:true,characterData:true});
  updateDock();
}
function catalogSearch(){
  const field=$id('search'),grid=$id(qt?'grid':en?'enGrid':'products');
  if(!field||!grid||!grid.isConnected||(qt&&!handmadeUI()))return;
  const catalog=(qt?$id('catalog'):document.querySelector(en?'.catalog-head':'.catalog-head-v12'))||grid;
  field.enterKeyHint='search';
  body.classList.add('ms-search-ready');
  const bar=document.createElement('div'),title=document.createElement('strong'),clear=document.createElement('button');
  bar.className='ms-search-summary';bar.hidden=true;
  clear.type='button';clear.textContent=t('Xóa tìm kiếm','Clear search');
  bar.append(title,clear);
  if(qt)catalog.prepend(bar);else catalog.before(bar);
  const align=node=>requestAnimationFrame(()=>{
    if(!node?.isConnected||!node.getClientRects().length)return;
    const head=document.querySelector(qt?'header':en?'.sticky':'.v13-search-sticky');
    const inset=head?Math.ceil(head.getBoundingClientRect().height)+8:8;
    window.scrollBy({top:node.getBoundingClientRect().top-inset,behavior:'instant'});
  });
  let previous='';
  function sync(jump=false){
    const q=field.value.trim(),changed=q!==previous;
    previous=q;
    body.classList.toggle('ms-searching',!!q);
    bar.hidden=!q;
    title.textContent=q?t('Tìm “','Results for “')+q+'”':'';
    if(!q){const strip=document.querySelector('.ms-hits');if(strip)strip.hidden=true}
    if(jump&&changed)align(q?bar:qt?catalog:$id('v20Collections')||catalog);
  }
  field.addEventListener('input',()=>sync(true));
  field.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.isComposing)return;
    if(!qt)e.preventDefault();
    field.blur();
    align(field.value.trim()?bar:catalog);
  });
  clear.onclick=()=>{
    field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));
    field.blur();
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button,a');
    if(!button)return;
    requestAnimationFrame(()=>{
      if(field.value.trim()!==previous)sync();
      if(button.matches('[data-category],#qt-type button,[data-price-limit],#favorites-toggle'))align($id('catalog'));
      if(button.matches('button[data-kind]'))align($id('v20Collections'));
    });
  },true);
  sync();
}
function searchTools(){
  const field=$id('search');if(!field)return;
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(Speech){
    const mic=document.createElement('button');mic.type='button';mic.className='ms-mic';mic.innerHTML=icon('mic');
    mic.title=t('Tìm bằng giọng nói','Voice search');mic.setAttribute('aria-label',mic.title);
    field.after(mic);
    mic.onclick=()=>{
      const r=new Speech();r.lang=en?'en-US':'vi-VN';
      r.onresult=e=>{field.value=e.results[0][0].transcript.trim().replace(/[.!?]$/,'');field.dispatchEvent(new Event('input',{bubbles:true}))};
      r.onend=()=>{mic.disabled=false};
      r.onerror=()=>notify(t('Không nghe được. Hãy nhập từ khóa.','Microphone unavailable. Try typing.'));
      try{r.start();mic.disabled=true;notify(t('Đang nghe…','Listening…'))}catch{mic.disabled=false}
    };
  }
  const hits=document.createElement('div');hits.className='ms ms-hits';hits.hidden=true;
  const anchor=field.closest('.v13-search-sticky,.sticky')||field.parentNode;
  anchor.after(hits);
  const norm=s=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  function match(){
    const key=norm(field.value), matches=key.length<2?[]:list.filter(p=>{
      const hay=norm(p.id+' '+short(p)+' '+p.name);
      return p.productGroup&&key.split(' ').every(x=>hay.includes(x));
    });
    hits.hidden=!matches.length||matches.length>12||!!(window.decorBrowse&&/\b(?:tt|gx) ?\d{2}\b/.test(key));
    hits.innerHTML=hits.hidden?'':matches.map(p=>btn('pick',picture(p)+`<span>${esc(short(p))}<b>${money(unit(p))}</b></span>`,'',`data-item="${p.id}"`)).join('');
  }
  field.addEventListener('input',match);
  hits.onclick=e=>{const p=byId(e.target.closest('button')?.dataset.item);if(p)buy(p)};
}
function installPhotoSharing(){
  const saved=()=>{
    try{
      const v=JSON.parse(localStorage.getItem('minidecor-favorites')||'[]');
      return Array.isArray(v)?v.map(byId).filter(Boolean):[];
    }catch{return []}
  };
  const picker=makeDialog('ms-photos'), gallery=makeDialog('ms-photos');
  let cards=[],pictures=[];
  const cleanup=()=>{for(const x of pictures)URL.revokeObjectURL(x.src);pictures=[];gallery.replaceChildren()};
  gallery.addEventListener('close',cleanup);
  function choosePhotos(first){
    const selected=saved();
    if(first&&!selected.includes(first))selected.unshift(first);
    cards=[...selected,...list.filter(p=>!selected.includes(p))];
    picker.innerHTML=`<div class="ms-panel">${head(t('Chia sẻ ảnh sản phẩm','Share product photos'))}
      <div class="ms-scroll">${cards.map(p=>`<label><input type="checkbox" value="${p.id}" ${first?p===first?'checked':'':selected.includes(p)?'checked':''}>${picture(p)}<span>${esc(short(p))}<small>${p.id} · ${money(unit(p))}</small></span></label>`).join('')}</div>
      <div class="ms-foot">${btn('preview','','ms-main')}</div></div>`;
    const create=picker.querySelector('[data-action="preview"]');
    const selection=()=>Array.from(picker.querySelectorAll('input:checked'),x=>byId(x.value));
    const update=()=>{const n=selection().length;create.disabled=!n;create.textContent=t('Xem trước','Preview')+' ('+n+')'};
    picker.onchange=update;update();
    picker.onclick=async e=>{
      const action=e.target.closest('button')?.dataset.action;
      if(action==='close')picker.close();
      if(action!=='preview'||create.disabled)return;
      const chosen=selection();
      create.disabled=true;
      try{
        cleanup();
        for(const p of chosen){
          create.textContent=t('Đang tạo ảnh ','Preparing ')+(pictures.length+1)+' / '+chosen.length;
          const blob=await photoCard(p);
          if(!picker.open||!create.isConnected){cleanup();return}
          pictures.push({p,blob,src:URL.createObjectURL(blob)});
        }
        showPhotos();
      }catch{
        cleanup();create.textContent=t('Thử tải ảnh lại','Try again');
      }finally{if(create.textContent.includes('/'))update();else create.disabled=false}
    };
    picker.showModal();
  }
  function showPhotos(){
    const files=typeof File==='function'?pictures.map(({p,blob})=>new File([blob],'Mini-Decor-'+p.id+'.jpg',{type:'image/jpeg'})):[];
    let native=false;
    try{native=files.length>0&&navigator.share&&navigator.canShare?.({files})}catch{}
    gallery.innerHTML=`<div class="ms-panel">${head(t('Ảnh sản phẩm','Product photos'))}
      <div class="ms-scroll">${pictures.map(({p,src})=>`<img src="${src}" alt="${esc(short(p))}"><a class="ms-save" href="${src}" download="Mini-Decor-${p.id}.jpg">${t('Tải ảnh','Download')} ${p.id} ↓</a>`).join('')}</div>
      <div class="ms-foot">${btn('forward',icon('share')+(native?t('Chia sẻ ảnh','Share photos'):t('Sao chép liên kết sản phẩm','Copy product links')),'ms-main')}</div></div>`;
    gallery.onclick=async e=>{
      const b=e.target.closest('button');
      if(b?.dataset.action==='close')gallery.close();
      if(b?.dataset.action!=='forward')return;
      if(native)try{await navigator.share({files,title:brand});return}catch(err){if(err.name==='AbortError')return}
      const links=pictures.map(({p})=>new URL(p.url,location.origin).href).join('\n');
      try{await navigator.clipboard.writeText(links);b.textContent=t('Đã sao chép liên kết','Links copied')}catch{
        const field=document.createElement('textarea');field.readOnly=true;field.value=links;
        gallery.querySelector('.ms-foot').prepend(field);field.select();
      }
    };
    gallery.showModal();
  }
  chooseShared=choosePhotos;
  if(qt||target)return;
  if(page){
    const share=document.createElement('button');share.type='button';share.className='ms-photo-trigger';
    share.textContent=t('Chia sẻ ảnh mẫu','Share product photos');share.onclick=()=>choosePhotos(current());
    offer.after(share);
    return;
  }
  const grid=$id(en?'enGrid':'products');
  if(!grid)return;
  const bar=document.createElement('div');bar.className='ms ms-saved';bar.hidden=true;grid.before(bar);
  const refreshSaved=()=>{
    const favs=saved(), tab=document.querySelector('.v20-nav [aria-current="page"]');
    const view=tab?.textContent.trim()===t('Yêu thích','Saved');
    bar.hidden=!view||!favs.length;if(bar.hidden)return;
    bar.innerHTML=`${btn('photo',icon('share')+t('Gửi ảnh yêu thích','Share saved photos'),'ms-alt')}<div class="ms-hits">${
      favs.map(p=>btn('buy',picture(p)+`<span>${esc(short(p))}<b>${money(unit(p))}</b></span>`,'',`data-item="${p.id}"`)).join('')}</div>`;
  };
  bar.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.action==='photo')choosePhotos();
    else if(b?.dataset.item)buy(byId(b.dataset.item));
  };
  const observer=new MutationObserver(refreshSaved);
  observer.observe(grid,{childList:true});
  observer.observe(body,{attributes:true,subtree:true,attributeFilter:['aria-current']});
  document.addEventListener('click',e=>{if(e.target.closest('.v19-fav'))refreshSaved()});
  refreshSaved();
}
async function photoCard(p){
  const c=document.createElement('canvas');c.width=960;c.height=1160;
  const ctx=c.getContext('2d'), im=new Image();im.crossOrigin='anonymous';im.src=p.image;await im.decode();
  ctx.fillStyle='#fffaf2';ctx.fillRect(0,0,c.width,c.height);
  const scale=Math.min(960/im.width,960/im.height);
  ctx.drawImage(im,(960-im.width*scale)/2,(960-im.height*scale)/2,im.width*scale,im.height*scale);
  ctx.fillStyle='#304a35';ctx.fillRect(0,960,960,200);
  ctx.fillStyle='white';ctx.font='bold 35px system-ui';ctx.fillText(short(p),32,1016,695);
  ctx.fillStyle='#ffcfab';ctx.font='bold 36px system-ui';ctx.fillText(p.id+'   ·   '+money(unit(p)),32,1073);
  ctx.fillStyle='white';ctx.font='27px system-ui';ctx.fillText(brand,32,1128);
  if(typeof qrMatrix==='function'){
    try{
      const matrix=qrMatrix(new URL(p.url,location.origin).href);
      const k=Math.floor(182/(matrix.length+8)),n=(matrix.length+8)*k;
      const left=938-n,y=960+Math.floor((200-n)/2);
      ctx.fillRect(left,y,n,n);ctx.fillStyle='#101d15';
      matrix.forEach((row,i)=>row.forEach((cell,j)=>{if(cell)ctx.fillRect(left+(4+j)*k,y+(4+i)*k,k,k)}));
    }catch{}
  }
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('No image')),'image/jpeg',.93));
}




const detail=makeDialog('ms-detail');
const book=()=>read(qt?'qt-favorites':'minidecor-favorites',[]);
function moreInfo(p,preselected=false){
  if(!p)return;
  let item=p,i=0,x=null,y=null;
  const returning=sheet.open&&mode!=='cart';
  const options=(line,action,exact)=>{
    if(returning){
      detail.close();
      if(multi){
        pickerStart=line.id;focusItem=line;selectedOnly=false;skuQuery='';
        repaint();find('.ms-scroll').scrollTop=0;
      }
      return;
    }
    if(action==='add'&&!line.productGroup&&line.price!=null){add(line);return}
    start(line,action,exact);
  };
  const group=family(p),photos=[...new Set([...p.images,p.image,...group.map(x=>x.image)].filter(Boolean))];
  const favKey=x=>qt?x.parent:x.id;
  const pics=photos.map((url,j)=>`<button type="button" data-index="${j}" aria-pressed="${!j}" aria-label="${t('Ảnh','Photo')} ${j+1}"><img src="${esc(previewURL(url,160))}" alt="" loading="lazy" decoding="async"></button>`).join('');
  detail.innerHTML=`<section class="ms-panel">${head(brand,btn('share',icon('share'),'ms-icon',named(t('Chia sẻ','Share')))+btn('cart',icon('bag'),'ms-icon',named(t('Giỏ hàng','Cart'))))}
  <div class="ms-scroll">
    <div class="new-viewer"><button type="button" data-action="zoom" aria-label="${t('Phóng to','Zoom')}"><img alt="${esc(p.title)}" src="${esc(previewURL(photos[0],800))}"></button><span>1 / ${photos.length}</span>${photos.length>1?btn('prev','‹','',named(t('Trước','Previous')))+btn('next','›','',named(t('Sau','Next'))):''}</div>
    ${photos.length>1?`<div class="new-strip">${pics}</div>`:''}
    <div class="form-summary">
      <div class="ms-between"><strong class="new-price" aria-live="polite"></strong>${btn('fav','♡','ms-icon',named(t('Yêu thích','Favorite')))}</div>
      <h2></h2><small class="form-stock"></small>
      ${btn('buy','','new-options')}
      <div class="form-swatches"></div><div class="form-inline"></div>
      <div class="ms-benefit">${t('SPX','Shipping')} · ${offerLine()}</div>
      ${isBundle(p)?`<small>${t('Giá sỉ từ '+policy().wholesaleFrom+' bó · '+money(policy().wholesale)+'/bó, giảm thêm 10%', 'Wholesale from '+policy().wholesaleFrom+' bundles')}</small>`:''}
    </div>
    <h3>${t('Chi tiết sản phẩm','Product details')}</h3><p></p>
    ${p.video?`<video preload="none" controls playsinline src="${esc(p.video)}"></video>`:''}
    ${btn('sharephoto',t('Chia sẻ ảnh mẫu','Share photos'),'ms-text')}
  </div>
  <div class="ms-foot"><div class="ms-actions">
  ${btn('add',icon('bag')+t('Thêm vào giỏ','Add to cart'),'ms-alt')}${btn('buy',p.price==null?t('Hỏi giá','Ask shop'):t('Mua ngay','Buy now'),'ms-main')}</div></div>
  </section>`;
  if(returning)detail.querySelector('.ms-actions').innerHTML=btn('close',t('Chọn tiếp','Continue choosing'),'ms-main');
  const get=q=>detail.querySelector(q),viewer=get('.new-viewer'),rail=get('.new-strip');
  const show=n=>{
    i=(n+photos.length)%photos.length;
    viewer.querySelector('img').src=previewURL(photos[i],800);viewer.querySelector('span').textContent=`${i+1} / ${photos.length}`;
    if(rail){
      for(const [j,b] of Array.from(rail.children).entries())b.setAttribute('aria-pressed',String(j===i));
      rail.scrollLeft=Math.max(0,rail.children[i].offsetLeft-rail.offsetLeft-rail.clientWidth/2+28);
    }
  };
  const choose=(line,exact=true)=>{
    item=line;detail.dataset.chosen=exact?'yes':'no';
    detail.dataset.variant=line.id;detail.dataset.product=line.parent;
    const {models,variants}=modelSet(line),swatches=get('.form-swatches'),inline=get('.form-inline');
    const varied=new Set(group.filter(x=>x.parent===line.parent).map(x=>x.price)).size>1;
    const display=varied&&!exact?esc(range(line)):priceLabel(line);
    get('.new-price').innerHTML=display;
    get('.form-summary h2').textContent=line.title;
    get('.ms-scroll>p').textContent=line.description||'';
    viewer.querySelector('img').alt=line.title;
    get('[data-action="fav"]').textContent=book().includes(favKey(line))?'♥':'♡';
    get('.form-stock').textContent=(group.length>1?t(group.length+' phân loại',group.length+' options'):line.sku)+' · '+stock(line);
    get('.new-options').innerHTML=`<b>${groupLabel(line)}</b><span>${exact||group.length===1?esc(short(line)):t('Chọn phân loại','Choose options')} ›</span>`;
    const prev=swatches.scrollLeft;
    swatches.innerHTML=models.map(x=>btn('swatch',picture(x),'',`data-item="${x.id}" aria-pressed="${exact&&design(x)===design(line)}" ${named(modelLabel(x))}`)).join('');
    swatches.scrollLeft=prev;
    inline.innerHTML=variants.length>1?`<b>${typeLabel(line)}</b><div class="form-formats">${variants.map(x=>formatButton(x,line,'swatch')).join('')}</div>`:'';
    if(!exact)for(const n of inline.querySelectorAll('[aria-pressed]'))n.setAttribute('aria-pressed','false');
    if(exact)show(Math.max(0,photos.indexOf(item.image)));
  };
  galleries.set(viewer.querySelector('[data-action="zoom"]'),{urls:photos.map(url=>previewURL(url,800)),show,position:()=>i});
  viewer.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
  viewer.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>42&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-y)){show(i+(d<0?1:-1));if(e.cancelable)e.preventDefault()}};
  detail.onclick=async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.index!==undefined)return show(Number(b.dataset.index));
    if(!byId(item.id))return detail.close();
    switch(b.dataset.action){
      case 'close':detail.close();break;
      case 'swatch':{
        const option=byId(b.dataset.item);
        if(!option)break;
        choose(option);
        if(group.length>1){
          const exact=!!b.closest('.form-inline')||modelSet(option).variants.length===1;
          options(option,'buy',exact);
          if(!exact&&multi)revealSku(option.id);
        }
        break;
      }
      case 'prev':show(i-1);break;
      case 'next':show(i+1);break;
      case 'zoom':enlarge({...item,image:photos[i],images:photos});break;
      case 'cart':showCart();break;
      case 'buy':case 'add':options(item,b.dataset.action,detail.dataset.chosen==='yes');break;
      case 'sharephoto':if(chooseShared)chooseShared(item);break;
      case 'share':{
        const url=linkFor(item);
        try{if(navigator.share)return await navigator.share({title:item.title,url})}catch(e){if(e.name==='AbortError')return}
        await copyText(url,t('Đã sao chép liên kết','Link copied'));break;
      }
      case 'fav':saveFavorite(item);b.textContent=book().includes(favKey(item))?'♥':'♡';break;
    }
  };
  choose(p,preselected||p!==first(p.parent));
  if(!detail.open)detail.showModal();
  if(preselected||p!==first(p.parent))show(Math.max(0,photos.indexOf(p.image)));
  get('.ms-scroll').scrollTop=0;
  const recent=qt?'qt-recent-products':'minidecor-viewed-v9',key=favKey(p);
  write(recent,[key,...read(recent,[]).filter(x=>x!==key)].slice(0,18));
}

function range(p){
  const a=list.filter(x=>x.parent===p.parent&&x.price!=null).map(unit);
  return !a.length?t('Liên hệ','Ask shop'):(new Set(a).size>1?t('Từ ','From '):'')+money(Math.min(...a));
}

// Shared storefront picker, based on the Kẽm nhung loại 1 order sheet.
// Products supply models, formats and photos. No separate checkout for imported lines.
let pickerStart='',selectedOnly=false,skuQuery='',reviewing=false,mixParts=[],mixIndex=0;
const isBundle=p=>qt&&p.parent==='kem-nhung';
const customMix=p=>p&&isBundle(p)&&p.model.includes('mix theo');
const stemColors=()=>list.filter(x=>isBundle(x)&&/^\d+\. /.test(x.model));
const completeMix=a=>Array.isArray(a)&&a.length===stemColors().length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&a.reduce((n,v)=>n+v,0)===100;
const missingMix=()=>mode!=='cart'&&list.some(x=>customMix(x)&&values[x.id])&&!completeMix(mixParts);
const allLines=()=>[...list,...recipes.values()];
function mixedLine(p,parts){
  if(!customMix(p)||!completeMix(parts))return p;
  // Two different recipes must stay separate even when they share a SKU.
  const id=p.id+'-mix-'+parts.join('-');
  const note=stemColors().map((x,i)=>parts[i]?modelName(x)+' × '+parts[i]:'').filter(Boolean).join(', ');
  const suffix=t(' · Mỗi bó gồm ',' · Per bundle ')+note;
  if(!recipes.has(id))recipes.set(id,{...p,id,mix:parts.slice(),sourceId:p.id,shortName:short(p)+suffix,name:p.name+suffix});
  return recipes.get(id);
}
function chosenLines(){
  const selected=selection(allLines(),values,active(),unit);
  for(const x of selected)if(!x.mix&&customMix(x)&&completeMix(mixParts)){
    const line=mixedLine(byId(x.id),mixParts);
    Object.assign(x,{id:line.id,name:line.name,shortName:short(line),mix:line.mix,sourceId:line.sourceId});
  }
  return selected;
}
function billedLines(){
  const rows=chosenLines();
  if(mode==='add'&&rows.length){
    const cartForQuote=readCart(),existing=selection(allLines(),cartForQuote,none,unit);
    for(const prev of existing){
      const same=rows.find(x=>x.id===prev.id);
      if(same)same.qty+=prev.qty;
      else rows.push(prev);
    }
  }
  if(quote(splitOrder(rows).priced).wholesale)for(const p of rows)if(p.stem&&byId(p.id)?.price!=null)p.price=unit({price:Math.round(policy().wholesale*(en?.9:1))});
  return rows;
}
function offerLine(){
  const v=policy();
  if(en)return t('','Shipping quoted separately');
  if(!inTime(v))return money(v.shipping)+'/đơn';
  return `Miễn ship trên ${money(freeAbove(v))}${v.discountPercent?' · Từ '+v.discountFrom+' món giảm '+v.discountPercent+'%':''}`;
}
function priceLabel(x){
  return x.price==null?t('Hỏi giá','Ask shop'):money(unit(x))+(x.old>x.price?` <del>${money(unit({price:x.old}))}</del>`:'');
}
function modelSet(p){
  const group=family(p),seen=new Map();
  for(const x of group){
    const key=design(x);
    if(!seen.has(key)||x.size===p.size)seen.set(key,x);
  }
  const models=[...seen.values()];
  if(isBundle(p)){
    const rank=x=>customMix(x)?0:x.model.includes('mix ngẫu')?1:x.stem?3:2;
    models.sort((a,b)=>rank(a)-rank(b));
  }
  return {models,variants:group.filter(x=>design(x)===design(p)),group};
}
function modelLabel(x){
  if(isBundle(x)&&customMix(x))return t('Mix theo yêu cầu','Custom mix');
  if(isBundle(x)&&x.model.includes('mix ngẫu'))return t('Mix ngẫu nhiên','Random mix');
  return pad(x)?x.model.slice(0,4):magnet(x)?x.id:modelName(x)||x.sku;
}
const groupLabel=x=>isBundle(x)?t('Màu sắc và phụ kiện','Colors and accessories'):t('Chọn mẫu','Design');
const typeLabel=x=>pad(x)?t('Kích thước','Size'):x.parent==='huong-duong'?t('Lời chúc','Greeting'):t('Hình thức','Format');
function formatButton(x,p,action){
  return btn(action,`${esc(x.variantSize||x.sku)}${dim(x)?` <small>${dim(x)}</small>`:''}<i></i>`,'form-chip',`data-item="${x.id}" aria-pressed="${x.id===p.id}"`);
}
function mixGrid(){
  const colors=stemColors(),n=mixParts.reduce((s,k)=>s+k,0),left=100-n;
  return `<div class="form-mix">
    <div class="ms-between"><b>${t('Tự phối 100 sợi','Mix 100 stems')}</b>${btn('mix-reset',t('Đặt lại','Reset'),'ms-text')}</div>
    <progress max="100" value="${n}"></progress>
    <div class="ms-between"><span>${n}/100 ${t('sợi','stems')}</span>${btn('fill-mix',left?t('Thêm '+left+' sợi còn lại','Fill remaining '+left):t('Đã đủ 100 sợi','Complete'),'ms-text',left?'':'disabled')}</div>
    <div class="ms-between"><b>${esc(modelName(colors[mixIndex]))}</b><div class="ms-step">${btn('fewer','−','',named(t('Bớt sợi','Fewer stems')))}<input type="text" inputmode="numeric" data-parts maxlength="3" value="${mixParts[mixIndex]}" ${named(t('Số sợi','Stems'))}>${btn('more','+','',named(t('Thêm sợi','More stems')))}</div></div>
    <div class="form-palette is-grid">${colors.map((x,j)=>btn('mix-color',picture(x)+`<span>${esc(modelName(x))}</span><i>${mixParts[j]||''}</i>`,'form-chip',`data-slot="${j}" aria-pressed="${j===mixIndex}"`)).join('')}</div>
    <small>${colors.map((x,j)=>mixParts[j]?esc(modelName(x))+' × '+mixParts[j]:'').filter(Boolean).join(' · ')}</small>
  </div>`;
}
function setMix(value){
  const used=mixParts.reduce((n,v,j)=>j===mixIndex?n:n+v,0);
  mixParts[mixIndex]=Math.min(100-used,Math.max(0,Math.trunc(value)||0));
  const mix=family(focusItem).find(customMix);
  if(mix&&!values[mix.id]&&max(mix.id))values[mix.id]=1;
  repaint();
}
function skuPanel(p){
  const familyRows=family(p);
  const rows=isBundle(p)?modelSet(p).models.flatMap(m=>familyRows.filter(x=>design(x)===design(m))):familyRows;
  const start=rows.find(item=>item.id===pickerStart)||p;
  const rank=x=>x.id===start.id?0:x.parent===start.parent&&design(x)===design(start)?1:2;
  rows.sort((a,b)=>rank(a)-rank(b));
  const cards=rows.map(x=>{
    const title=customMix(x)?modelLabel(x):short(x);
    const format=dim(x);
    return `<div class="sku-choice" data-item="${esc(x.id)}">
      ${btn('zoom',picture(x)+icon('zoom'),'sku-photo',named(t('Phóng to ','Zoom ')+title))}
      ${btn('pick',`<b>${esc(title)}</b>${format?`<small>${format}</small>`:''}<span class="sku-price"></span>`,'sku-pick',named(t('Thêm ','Add ')+title))}
      ${step(x)}
      ${customMix(x)?'<div class="sku-recipe" hidden></div>':''}
    </div>`;
  });
  return `<div class="sku-list">
    <div class="sku-filters">
      ${rows.length>9?`<input type="search" data-find-sku autocomplete="off" value="${esc(skuQuery)}" placeholder="${t('Tìm màu, mẫu, SKU','Find design or SKU')}" ${named(t('Tìm phân loại','Find options'))}>`:`<b>${t('Chọn nhiều mẫu','Choose options')}</b>`}
      ${btn('selected','','sku-filter','aria-pressed="false"')}
    </div>
    <small class="sku-hint">${t('Chạm tên mẫu hoặc dấu + để thêm. Bạn có thể nhập số lượng.','Tap a name or + to add, or type a quantity.')}</small>
    ${cards.join('')}<small class="sku-empty" hidden>${t('Không tìm thấy mẫu phù hợp.','No matching options.')}</small></div>`;
}
function revealSku(id){
  const el=Array.from(sheet.querySelectorAll('.sku-choice')).find(el=>el.dataset.item===id);
  if(el){
    if(el.hidden){selectedOnly=false;skuQuery='';const input=find('[data-find-sku]');if(input)input.value='';filterSkus()}
    el.scrollIntoView({block:'nearest'});
  }
}
function filterSkus(){
  const count=Object.keys(values).length,b=find('[data-action="selected"]');
  if(!b)return;
  if(!count)selectedOnly=false;
  b.disabled=!count;
  b.textContent=selectedOnly?t('Tất cả mẫu','All options'):t('Đã chọn ('+count+')','Selected ('+count+')');
  b.setAttribute('aria-pressed',String(selectedOnly));
  if(selectedOnly&&skuQuery){skuQuery='';find('[data-find-sku]').value=''}
  const words=normal(skuQuery).split(/\s+/).filter(Boolean);
  let matches=0;
  for(const el of sheet.querySelectorAll('.sku-choice')){
    const x=byId(el.dataset.item);
    const text=words.length?normal([x.sku,short(x),x.model,x.size,x.id].join(' ')):'';
    el.hidden=selectedOnly?!values[x.id]:!words.every(word=>text.includes(word));
    if(!el.hidden)matches++;
    const recipe=el.querySelector('.sku-recipe');
    if(recipe){
      recipe.hidden=!values[x.id];
      if(!recipe.hidden&&!recipe.childElementCount)recipe.innerHTML=mixGrid();
      if(recipe.hidden)recipe.replaceChildren();
    }
  }
  find('.sku-empty').hidden=matches>0;
}
function choices(){
  const p=focusItem;
  return `<div class="ms-selected" data-item="${p.id}">
    ${btn('zoom',picture(p)+icon('zoom'),'ms-thumb',named(t('Phóng to ảnh','Zoom photo')))}
    <div><small>${esc(p.title)}</small><b class="form-price" aria-live="polite">${priceLabel(p)}</b>
    <span class="form-picked">${esc(short(p))}</span><span class="form-tier"></span></div>${closeBtn()}</div>
    <div class="form-ship"><b>SPX</b><span>${offerLine()}</span></div>
    ${multi?skuPanel(p):''}
    <div class="form-info"><small>SKU · ${esc(p.sku)} · ${stock(p)}</small>${btn('details',t('Xem chi tiết','Details'),'ms-text')}</div>`;
}
function updatePicker(q){
  const p=focusItem;
  const count=Object.values(values).reduce((s,n)=>s+n,0);
  if(multi){
    filterSkus();
    const card=find('.ms-selected');
    if(card.dataset.item!==p.id){
      card.dataset.item=p.id;
      card.querySelector('.ms-thumb').innerHTML=picture(p)+icon('zoom');
      card.querySelector('small').textContent=p.title;
      card.querySelector('.form-picked').textContent=short(p);
      find('.form-info small').textContent='SKU · '+p.sku+' · '+stock(p);
    }
  }
  find('.form-tier').textContent=p.stem&&policy().wholesaleFrom?
    q.wholesale?t('Đang áp dụng giá sỉ','Wholesale applied'):t(policy().wholesaleFrom+' bó · '+money(policy().wholesale)+'/bó',policy().wholesaleFrom+'+ bundles · wholesale'):t('Đã chọn ','Selected ')+count;
  find('.form-price').innerHTML=q.wholesale&&p.stem?money(unit({price:Math.round(policy().wholesale*(en?.9:1))})):priceLabel(p);
  const note=en?'Shipping quoted separately':[money(q.subtotal),q.shipping?'+ Ship '+money(q.shipping):q.count?'Miễn phí ship':'',q.discount?'− '+money(q.discount):''].filter(Boolean).join(' · ');
  const key=mode==='add'&&q.count>count?t('Cả giỏ sau khi thêm','Cart after adding'):t('Tổng dự kiến','Estimated total');
  find('.ms-sum').innerHTML=`<div class="ms-between"><span>${key} · ${q.count} ${t('món','items')}</span><strong>${money(q.total)}</strong></div>${count?`<small>${note}</small>`:''}`;
}
// A domestic cart may qualify for free shipping by adding one real, available SKU.
// Compare final totals with the active coupon and discounts, never just the postage.
function shippingChoice(rows,q,preferred=''){
  const policyNow=policy();
  if(en||mode!=='cart'||!q.shipping||!rows.length||!inTime(policyNow))return;
  const hidden=new Set([...(source.hidden||[]),...source.products.filter(p=>p.hidden||p.draft).map(p=>p.id)]);
  const current=new Set(rows.map(x=>x.parent));
  const limit=freeAbove(policyNow)-q.subtotal;
  let best,priority=Infinity;
  const options=[];
  for(const item of list){
    if(item.price<=limit||!Number.isSafeInteger(item.price)||item.price<1||
       values[item.id]||hidden.has(item.parent)||customMix(item)||item.stock===0)continue;
    if(!qt&&!max(item.id))continue;
    // Prefer a different product at equal price, especially inexpensive accessories.
    const score=item.price*2+Number(current.has(item.parent));
    if(score<priority){best=item;priority=score}
    options.push(item);
  }
  if(!best)return;
  const variants=options.filter(x=>x.parent===best.parent&&x.price===best.price);
  const item=variants.find(x=>x.id===preferred)||best;
  const after=sum([...rows,{...item,qty:1,price:unit(item)}]);
  const saving=q.total-after.total;
  if(after.shipping||saving < -q.shipping)return;
  return {item,after,saving,variants};
}
function displayAddOn(rows,q,ready,preferred=''){
  const node=find('.ms-add-on');
  const deal=ready&&shippingChoice(rows,q,preferred);
  if(!deal){node.hidden=true;node.replaceChildren();return false}
  const {item,after,saving,variants}=deal;
  const note=saving>0?'Tiết kiệm '+money(saving):saving<0?'Chỉ trả thêm '+money(-saving):'Tổng tiền không đổi';
  const summary=variants.length>1?`<select aria-label="Chọn mẫu mua kèm">${variants.map(x=>
    `<option value="${esc(x.id)}" ${x.id===item.id?'selected':''}>${esc(short(x))}</option>`).join('')}</select>`:
    (item.productGroup?`<small>${esc(short(item))}</small>`:'');
  node.hidden=false;
  node.innerHTML=`<div class="ms-offer-heading"><strong>Mua kèm để miễn ship</strong></div>
    <div class="ms-offer-product"><img src="${esc(previewURL(item.image,160))}" width="54" height="54" alt="">
      <div><b>${esc(cardCaption(item.title))}</b>${summary}</div>
      ${btn('add-offer','+ Thêm '+money(item.price),'',`data-offer="${esc(item.id)}" data-cost="${item.price}" data-total="${after.total}"`)}</div>
    <div class="ms-offer-total"><span>Tổng mới <b>${money(after.total)}</b></span><strong>${note}</strong></div>`;
  return true;
}
function applyAddOn(button){
  const {priced}=splitOrder(billedLines()),id=button.dataset.offer;
  const deal=shippingChoice(priced,sum(priced),id);
  if(checking||!deal||!validLines(priced,max)||!max(id)||deal.item.id!==id||
     deal.item.price!==Number(button.dataset.cost)||deal.after.total!==Number(button.dataset.total)){
    refresh();notify('Giỏ hàng đã thay đổi. Vui lòng kiểm tra lại.');return;
  }
  values[id]=1;ignored.delete(id);
  writeCart(values);eventTrack('add_cart');recordInterest([deal.item]);
  repaint();
  notify('Đã thêm '+cardCaption(deal.item.title)+' · Miễn ship');
}


function incentives(rows,q,suggestion,hasOffer=false){
  if(!q.count)return '';
  if(en)return '<div class="ms-benefit">International shipping is quoted separately. Select your destination to request a quote.</div>';
  const v=policy(),last=(mode!=='cart'&&rows.find(x=>x.id===focusItem.id))||rows[0];
  const next=rows.find(x=>x.id===last.id&&x.qty<max(x.id))||rows.find(x=>x.qty<max(x.id));
  const threshold=freeAbove(v),below=q.shipping>0,moreDiscount=v.discountPercent>q.rate&&q.count<v.discountFrom;
  const goal=below?threshold+1:moreDiscount?v.discountFrom:1;
  const progress=below?q.subtotal:moreDiscount?q.count:1;
  const canAdd=!hasOffer&&next&&inTime(v)&&(below||moreDiscount);
  const after=canAdd?sum(rows.map(x=>x===next?{...x,qty:x.qty+1}:x)):null;
  if(suggestion&&after&&after.total<q.total){
    suggestion.innerHTML=`<div><strong>${after.count} món · ${money(after.total)}</strong><small>Trả ít hơn ${money(q.total-after.total)}${!after.shipping&&q.shipping?' nhờ miễn ship':''}</small></div>${btn('another','+ Thêm 1','',`data-item="${next.id}"`)}`;
    suggestion.hidden=false;
  }
  const saving=q.discount+v.shipping-q.shipping;
  const offer=!inTime(v)?'Giao hàng SPX':below?'Miễn ship khi tiền hàng trên '+money(threshold):
    moreDiscount?`Đã miễn ship · Thêm ${v.discountFrom-q.count} món để giảm ${v.discountPercent}%`:
    (q.wholesale?'Giá sỉ kẽm nhung · ':'')+'Miễn ship'+(q.rate?` và giảm ${q.rate}%`:'');
  return `<div class="ms-benefit"><div class="ms-between"><strong>${offer}</strong>${saving?`<small>Tiết kiệm ${money(saving)}</small>`:''}</div>
    <div class="ms-progress" aria-hidden="true"><i style="width:${below?Math.min(99,progress*100/goal):Math.min(progress,goal)*100/goal}%"></i></div>
    ${canAdd?`<div class="ms-between"><span>Thêm 1 · tổng <b>${money(after.total)}</b></span>${btn('another','+ Thêm 1','',`data-item="${next.id}"`)}</div>`:''}</div>`;
}



// Storefront calendar. Represent local dates as integer days to avoid timezone/DST drift.
const seasonDay=86400000;
const localDay=(ms=Date.now())=>Math.floor((ms+7*3600000)/seasonDay);
function yearThemes(y){
  const date=(m,d)=>Date.UTC(y,m-1,d)/seasonDay;
  const sunday=(month,n)=>date(month,1)+(7-new Date(date(month,1)*seasonDay).getUTCDay())%7+7*(n-1);
  // Vietnam lunar dates in civil time: Tết, Vu Lan, Trung thu. Do not reuse a lunar date next year.
  const dates={2026:[217,827,925],2027:[206,816,915],2028:[126,903,1003]};
  const lunar=(i)=>dates[y]?.[i];
  const rows=[];
  function event(key,when,vi,eng,weight,words,craft,decor){
    if(!when)return;
    const end=when>1231?when:date(Math.floor(when/100),when%100);
    const endDate=new Date(end*seasonDay),m=endDate.getUTCMonth();
    const dom=Math.min(endDate.getUTCDate(),new Date(Date.UTC(y,m,0)).getUTCDate());
    // Open one calendar month and 15 days early, never less than 45 days before the occasion.
    const start=Math.min(end-45,Date.UTC(y,m-1,dom-15)/seasonDay);
    rows.push({key,year:y,start,end,name:t(vi,eng),weight,words,ids:(qt?craft:decor).split(' ')});
  }
  event('year',101,'Năm mới','New Year',1,/nam moi|tan nien|new year|kim tien/,
    'sapo-100991024 sapo-100991006 sapo-100991014 da-lan-huong ly toc','GX01 TT12 GX02 MD003 MD005');
  event('tet',lunar(0),'Tết Nguyên đán','Tết',8,/\btet\b|hoa dao|hoa mai|canh quat|don xuan|lunar new year/,
    'dao-mai sapo-100990996 sapo-100991031 lua sapo-100991021 sapo-100990997 sapo-100990986 sapo-100990979 sapo-100991009','TT11 GX07 GX06 GX04 GX01 MD009');
  event('valentine',214,'Valentine','Valentine’s Day',4,/valentine|trai tim|hoa hong|tinh yeu|14[/.]2\b/,
    'sapo-100990978 sapo-100991036 sapo-100990995 cam den-hoa-lan','GX06 MD005 TT08 TT07 GX05');
  event('march',308,'Quà 8/3','Women’s Day',5,/8[/.]0?3\b|quoc te phu nu|tulip|cam tu cau/,
    'sapo-100991019 cam sapo-100991017 sapo-100991043 den-hoa-lan huong-duong','GX05 GX08 TT08 MD003 MD004');
  event('green',422,'Góc xanh','Green corners',1,/chau (cay|hoa)|xuong rong|bonsai|mau xanh/,
    'sapo-100991039 sapo-100991024 sapo-100990985 da-lan-huong huong','GX10 GX05 TT09 GX12 MD006');
  event('april',430,'Lễ 30/4','April holiday',2,/viet nam|trong dong|hoa sen|la co|que huong/,
    'sapo-100990991 sapo-100991028 huong-duong ly','GX03 GX09 GX10 TT06 TT09');
  event('mother',sunday(5,2),'Ngày của Mẹ','Mother’s Day',4,/tang me|ngay cua me|hoa ly|gio hoa/,
    'sapo-100991017 ly sapo-100991016 den-hoa-lan cam','GX05 GX01 TT02 GX08 MD009');
  event('grad',531,'Mùa tốt nghiệp','Graduation',3,/tot nghiep|chia tay|huong duong|ky yeu/,
    'huong-duong sapo-100990993 sapo-100991025 den-huong-duong cam','TT05 GX11 TT12 MD003 MD001');
  event('kids',601,'Quà 1/6','Children’s Day',4,/thieu nhi|hoat hinh|con vat|huou cao co|cho be|pokemon|doraemon/,
    'sapo-100991042 sapo-99302776 sapo-100991032 sapo-100990988 huong','MD004 MD003 MD005 TT01 TT06 MD008');
  event('father',sunday(6,3),'Ngày của Cha','Father’s Day',3,/tang (cha|bo|ba)\b|ngay cua cha|kim tien/,
    'sapo-100991006 sapo-100991024 sapo-100991008 huong-duong lua','TT03 TT04 GX03 TT01 MD009');
  event('family',628,'Ngày Gia đình','Family Day',2,/gia dinh|trang tri nha|cam binh/,
    'sapo-100991035 sapo-100991004 ly toc den-hoa-lan','GX01 TT02 GX07 MD005 MD001');
  event('summer',720,'Mùa hè','Summer',1,/mua he|con sua|bien xanh|moc khoa|hoa huong duong/,
    'sapo-100990988 sapo-100991042 sapo-100990985 huong-duong kem-nhung','TT09 TT06 MD006 MD004 TT01');
  event('vulan',lunar(1),'Vu Lan','Vu Lan',3,/vu lan|hoa sen|hoa hong|phat thien/,
    'sapo-100990991 sapo-100991036 ly cam den-hoa-lan','MD009 GX05 GX10 GX01');
  event('national',902,'Quốc khánh','National Day',2,/quoc khanh|viet nam|trong dong|hoa sen|la co/,
    'sapo-100990991 sapo-100991028 huong-duong ly','GX03 GX05 GX09 TT06 TT09');
  event('school',905,'Tựu trường','Back to school',4,/dung but|goc hoc tap|tuu truong|di hoc|vo o ly/,
    'sapo-100991025 sapo-99302776 sapo-100991041 sapo-100991008 den-huong-duong','GX11 TT05 MD003 TT01 MD001');
  event('moon',lunar(2),'Trung thu','Mid-Autumn',5,/trung thu|den long|den ong sao|trang ram|mid.autumn/,
    'sapo-100990988 sapo-100991023 den-hoa-lan den-huong-duong','TT10 TT06 TT09 MD003 MD004');
  event('october',1020,'Quà 20/10','Vietnamese Women’s Day',5,/20[/.]10|phu nu viet nam|hoa hong|gio hoa/,
    'sapo-100991018 sapo-100991016 sapo-100991036 cam huong-duong','GX05 GX08 TT08 MD004 MD005');
  event('halloween',1031,'Halloween','Halloween',2,/halloween|bi ngo|hoa trang|den led|con sua|diet quy/,
    'sapo-100990988 sapo-100991023 sapo-100991027 den-hoa-lan','MD007 MD008 MD001 TT01 GX04');
  event('teachers',1120,'Quà 20/11','Teachers’ Day',5,/20[/.]11|nha giao|thay co|co giao|dung but/,
    'sapo-100991019 sapo-100991025 huong-duong sapo-100991017 ly','GX11 TT05 GX05 MD003 TT02');
  event('xmas',1225,'Giáng sinh','Christmas',5,/noel|giang sinh|christmas|cay thong/,
    'sapo-100991022 vong sapo-100990992 moc gay sapo-100991034','MD005 MD003 TT01 MD004 GX01');
  return rows;
}
function liveThemes(today){
  const y=new Date(today*seasonDay).getUTCFullYear();
  return [...yearThemes(y),...yearThemes(y+1)].filter(x=>x.start<=today&&today<=x.end);
}
// Only successful add-to-cart actions count. Send parent IDs, never customer or order fields.
const interestCooldown=new Map();
let seasonalRefresh=null,interestIds=[];
function recordInterest(rows){
  if(typeof fetch!=='function')return;
  const now=Date.now(),ids=[...new Set(rows.map(p=>byId(p.id)?.parent).filter(Boolean))]
    .filter(id=>!interestCooldown.has(id)||now-interestCooldown.get(id)>1800000).slice(0,24);
  if(!ids.length)return;
  for(const id of ids)interestCooldown.set(id,now);
  fetch(api+'/interest',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
    body:JSON.stringify(ids)}).catch(()=>{});
}
function readInterest(response){
  const raw=response.headers?.get('X-Shop-Picks');
  if(raw==null||interestIds.join(',')===raw)return;
  interestIds=raw.split(',').filter(Boolean).slice(0,12);
  seasonalRefresh?.();
}
function seasonPlan(today,manual){
  const available=new Map(),interest=new Map(),legacy=qt?handmadeUI()?.catalog?.ranking?.():null;
  const hidden=new Set(source.hidden||[]);
  for(const line of list){
    const key=line.parent;
    if(hidden.has(key)||!max(line.id))continue;
    if(!available.has(key))available.set(key,[]);
    available.get(key).push(line);
    let score=interest.get(key)||0;
    if(!qt)score+=Math.max(0,Number(window.miniStockById?.get(line.id)?.sold)||0);
    interest.set(key,score);
  }
  for(const [id,n] of interest){
    const pos=interestIds.indexOf(id);
    const fallback=legacy?.has(id)?Math.max(0,5-legacy.get(id)):Math.min(5,Math.log2(1+n));
    interest.set(id,pos<0?fallback:12-pos*.5);
  }
  const themes=liveThemes(today);
  const seasonal=/\btet\b|noel|giang sinh|christmas|trung thu|halloween/;
  const rows=source.products.filter(p=>available.has(p.id)&&!p.hidden);
  const labels=new Map(rows.map(p=>[p.id,normal([p.category,p.name,p.nameEn].join(' '))]));
  const candidates=themes.map(theme=>{
    const picks=[],seen=new Set();
    function push(p,boost){
      if(!p||seen.has(p.id))return;
      seen.add(p.id);picks.push({p,score:boost+interest.get(p.parent)});
    }
    theme.ids.forEach((key,i)=>{
      const exact=available.get(key)?.[0];
      const model=!qt&&!exact&&/^(TT|GX)\d\d$/.test(key)?list.find(p=>p.model?.startsWith(key+' ')&&available.get(p.parent)?.includes(p)):null;
      push(exact||model,9-i*.55);
    });
    for(const p of rows){
      if(!theme.words.test(labels.get(p.id)))continue;
      const lines=available.get(p.id);
      if(!p.id.endsWith('MOUSEPAD-V1')||!picks.some(x=>x.p.parent===p.id))push(lines[0],8);
    }
    picks.sort((a,b)=>b.score-a.score);
    const heat=[...new Set(picks.map(x=>x.p.parent))].map(id=>interest.get(id)).sort((a,b)=>b-a);
    const leading=(heat[0]||0)+(heat[1]||0)*.4;
    return {...theme,picks:picks.map(x=>x.p),score:theme.weight+leading*.25+(1-(theme.end-today)/46)*5};
  }).filter(theme=>theme.picks.length);
  candidates.sort((a,b)=>b.score-a.score||a.end-b.end);
  const active=candidates.find(x=>x.key===manual)||candidates[0];
  const order=new Map();
  const promote=id=>{if(!order.has(id))order.set(id,order.size)};
  if(active)for(const p of active.picks)promote(p.parent);
  for(const theme of candidates)for(const p of theme.picks)promote(p.parent);
  for(const [id,n] of [...interest].sort((a,b)=>b[1]-a[1]))if(n>0&&!seasonal.test(labels.get(id)))promote(id);
  const rank=id=>{
    const parent=byId(id)?.parent||id;
    if(!available.has(parent))return 10003;
    return order.get(parent)??(seasonal.test(labels.get(parent))?10002:10000);
  };
  return {candidates,active,rank};
}


function mountThemes(){
  const root=document.querySelector(qt?'main.shell':'main.wrap');
  const anchor=root?.querySelector(qt?'.bio-home':'.nav');
  const grid=$id(qt?'grid':en?'enGrid':'products');
  if(!anchor||!grid||page&&!target||!['','/en'].includes(cleanPath(location.pathname)))return;
  const section=document.createElement('section');
  section.id='season-shop';section.className='ms';
  section.setAttribute('aria-label',t('Mua theo chủ đề','Shop by occasion'));
  if(qt){anchor.before(section);root.append(anchor)}else anchor.after(section);
  let manual='',today,plan,lastMarkup='';
  const padCode=p=>pad(p)&&/^(TT|GX)\d\d /.test(p.model||'');
  const nameFor=p=>padCode(p)?t('Lót chuột ','Mouse pad · ')+modelName(p).replace(/^(TT|GX)\d\d /,''):
    cardCaption(p.title);
  function card(p){
    const name=nameFor(p),price=range(p),img=padCode(p)?p.image:media(product(p.parent))[0]||p.image;
    return `<div class="season-card"><button type="button" data-look="${esc(p.id)}" class="season-look" ${named(name)}>
      <span class="season-picture"><img src="${esc(previewURL(img,384))}" loading="lazy" decoding="async" width="192" height="192" alt=""></span>
      <span class="season-name">${esc(name)}</span></button>
      <div><strong>${esc(price)}</strong><button type="button" class="season-add" data-put="${esc(p.id)}" ${named(t("Thêm theo chủ đề · ","Add from collection · ")+name)}>${icon("bag")}</button></div></div>`;
  }
  function draw(){
    const {active,candidates}=plan;
    section.hidden=!active;
    if(!active){section.replaceChildren();lastMarkup='';return}
    const tabs=candidates.map(x=>
      `<button type="button" data-season="${x.key}" aria-pressed="${x===active}" aria-controls="season-items">
        ${esc(x.name)} <span aria-hidden="true">${x.picks.length}</span></button>`).join('');
    const html=`<div class="season-head">
        <h2>${t('Mua theo chủ đề','Shop by occasion')}</h2>
        <button type="button" data-browse>${t('Danh mục','Categories')} <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v14m-6-6 6 6 6-6"/></svg></button>
      </div>
      <div class="season-tabs" role="group" aria-label="${t('Chọn dịp','Pick an occasion')}">${tabs}</div>
      <div id="season-items" class="season-grid" role="group" aria-label="${esc(active.name+' · '+active.picks.length+t(' mẫu',' designs'))}">
        ${active.picks.map(card).join('')}
      </div>`;
    if(html===lastMarkup)return;
    lastMarkup=html;
    section.innerHTML=html;
  }

  function refresh(){
    const day=localDay();
    if(today!==day){manual='';today=day}
    plan=seasonPlan(today,manual);
    if(plan.active?.key!==manual)manual='';
    window.shopSeasonRank=plan.rank;
    const festive=plan.candidates.some(x=>x.key==='tet'&&x.year===2027);
    if(festive&&!$id('tet27'))mountTet();
    if($id('tet27'))$id('tet27').hidden=!festive||plan.active?.key!=='tet';
    body.classList.toggle('tet27',festive&&plan.active?.key==='tet');
    draw();
    if(qt)handmadeUI()?.render();
    else if(!en&&typeof renderProducts==='function'&&$id('sort')?.value==='season')renderProducts();
    orderDecor();
  }
  // Keep each group together in the default catalog. Preserve the original
  // DOM nodes and listeners used by product cards, stock updates and filters.
  function orderDecor(){
    if(qt||!plan)return;
    const ranked=(en||$id('sort')?.value==='season')&&!$id('search')?.value.trim()&&
      !(typeof imageScores!=='undefined'&&imageScores);
    const browse=window.decorBrowse;
    const grouped=ranked&&browse?.canGroup?.();
    const bands=Array.from(grid.querySelectorAll(':scope > .catalog-band'));
    const groups=new Map();
    for(const el of grid.children){
      if(el.classList.contains('catalog-band'))continue;
      const link=el.matches('a[href]')?el:el.querySelector('a[href]');
      const p=ranked&&!el.hidden&&!el.matches('.ch-replaced,.empty')&&findProduct(link?.getAttribute('href'));
      if(!grouped||!p||!el.getClientRects().length){
        el.style.order=p?String(plan.rank(p.id)):'';
        continue;
      }
      const name=browse.groupName(product(p.parent),p);
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push({el,rank:plan.rank(p.id)});
    }
    let order=0;
    const rows=[...groups].map(([name,items])=>({name,items:items.sort((a,b)=>a.rank-b.rank)}));
    rows.sort((a,b)=>a.items[0].rank-b.items[0].rank);
    const show=rows.length>1;
    for(const {name,items} of rows){
      if(show){
        let band=bands.shift();
        if(!band){
          band=document.createElement('h3');band.className='catalog-band';
          band.append(document.createElement('span'),document.createElement('small'));
          items[0].el.before(band);
        }
        band.firstChild.textContent=name;
        band.lastChild.textContent=items.length+t(' sản phẩm',items.length===1?' product':' products');
        band.style.order=String(order++);
      }
      for(const {el} of items)el.style.order=String(order++);
    }
    for(const band of bands)band.remove();
  }

  section.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.season){
      const before=section.getBoundingClientRect().top;
      manual=b.dataset.season;refresh();
      section.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      // Compensate for the illustration above the tabs opening or closing.
      const shift=section.getBoundingClientRect().top-before;
      if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
      return;
    }
    if(b.hasAttribute('data-browse')){
      const dest=(qt?$id('catalog'):$id('v20Collections')||document.querySelector('.md-family'))||grid;
      dest.scrollIntoView({block:'start'});
      dest.querySelector('button[aria-pressed=true],select,button')?.focus({preventScroll:true});
      return;
    }
    const item=byId(b.dataset.put||b.dataset.look);
    if(!item||!max(item.id)){refresh();return}
    if(b.dataset.look){moreInfo(item,!!padCode(item));return}
    add(item);
    if(padCode(item)&&sheet.open)revealSku(item.id);
  };
  if(!qt){
    const observer=new MutationObserver(changes=>{
      if(changes.some(r=>r.type==='attributes'||(r.target===grid&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList.contains('catalog-band')))))orderDecor();
    });
    observer.observe(grid,{childList:true,subtree:true,attributeFilter:['hidden']});
  }
  seasonalRefresh=refresh;
  refresh();
  document.addEventListener('shop:catalog',refresh);
  if(!qt)window.miniStockRequest?.then(refresh).catch(()=>{});
  const checkDay=()=>{if(!document.hidden&&localDay()!==today)refresh()};
  document.addEventListener('visibilitychange',checkDay);
  window.addEventListener('pageshow',checkDay);
  // One wake-up per local midnight, plus checks when a sleeping tab resumes.
  function midnight(){
    const next=(localDay()+1)*seasonDay-7*3600000;
    setTimeout(()=>{checkDay();midnight()},Math.max(500,next-Date.now()+250));
  }
  midnight();
}


function tetBlossoms(){
  // A small fixed set of flowers. Each path stays inside the banner.
  const petals=[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">
    <path fill="currentColor" d="M0 1C-3-1-7-6-5-10Q-3-13 0-11Q3-13 5-10C7-6 3-1 0 1Z"/>
    <path fill="#fff" opacity=".42" d="M-4-9Q-3-12 0-10Q-2-10-4-6Z"/>
    <path d="M0 0V-5" stroke="#b54517" stroke-width=".85"/><circle cy="-5" r="1" fill="#fffbcd"/>
  </g>`).join('');
  const pieces=['dao','mai','mai','dao','dao','mai','mai','dao'];
  return `<div class="tz-blossoms" aria-hidden="true">
    <svg width="0" height="0" focusable="false"><defs>
      <g id="tz-bloom">${petals}<circle r="3" fill="#e0732e"/><circle r="1.8" fill="#fff2aa"/></g>
      <g id="tz-petal"><path fill="currentColor" d="M-9 7Q-11-7 4-10Q11-9 9-3Q8 6-9 7Z"/><path d="M-7 6Q-2-4 6-8" stroke="#fff" opacity=".55" fill="none"/></g>
    </defs></svg>
    ${pieces.map((kind,i)=>`<i class="tz-${kind}"><svg focusable="false" viewBox="-13 -13 26 26"><use href="#tz-${[2,4,7].includes(i)?'petal':'bloom'}"/></svg></i>`).join('')}
  </div>`;
}
function mountTet(){
  const root=document.querySelector(qt?'main.shell':'main.wrap');
  if(!root)return;
  body.classList.add('tet27');
  const anchor=root.querySelector(qt?'.bio-home':'.nav');
  if(!anchor||!$id(qt?'grid':en?'enGrid':'products')||page&&!target||$id('tet27'))return;
  const art=new URL('tet-dinh-mui.webp',seasonalScript).href;
  const panel=document.createElement('section'),collapseKey='tet27-folded-'+store;
  panel.id='tet27';
  const name=qt?t('Tết nở hoa','Spring blooms'):t('Tết về nhà','Tết at home');
  const pickName=qt?t('Chọn hoa Tết','Shop flowers'):t('Chọn quà Tết','Shop gifts');
  const title=qt?t('Hoa đón Tết','Flowers for Tết'):t('Quà đón Tết','Gifts for Tết');
  const label=t('Xuân Đinh Mùi','Year of the Goat');
  const arrow='<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
  const star='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0Q13.7 10 24 12Q13.7 14 12 24Q10.3 14 0 12Q10.3 10 12 0Z"/></svg>';
  const flower='<svg width="22" height="22" aria-hidden="true" viewBox="-20 -20 40 40" fill="currentColor">'+[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0-4C-11-8-7-21 0-17C7-21 11-8 0-4Z"/>`).join('')+'<circle r="3"/></svg>';
  panel.setAttribute('aria-label',label+' 2027');
  panel.innerHTML=`<div class="tz-frame" aria-hidden="true"></div>
    <div class="tz-stars" aria-hidden="true">${star+star+star+flower+flower}</div>
    <img class="tz-scene" src="${esc(art)}" width="900" height="600" alt="" decoding="async" fetchpriority="high">
    ${tetBlossoms()}
    <div class="tz-copy"><div class="tz-year">${flower}<span>${label}</span><i></i>2027</div>
      <h2>${name}</h2>
      <p>${qt?t('Tự tay làm hoa, đón xuân vào nhà.','Flowers made by hand, with love.'):t('Quà xinh cho góc nhỏ của bạn.','Little gifts for your favorite corners.')}</p>
      <button class="tz-go" type="button" aria-haspopup="dialog">${pickName} ${arrow}</button>
    </div>
    <button class="tz-fold" type="button"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 13 6-6 6 6"/></svg></button>`;
  const toggle=panel.querySelector('.tz-fold');
  function fold(compact){
    panel.classList.toggle('tz-small',compact);
    toggle.setAttribute('aria-expanded',String(!compact));
    const hint=compact?t('Mở rộng ảnh Tết','Expand Tết banner'):t('Thu gọn ảnh Tết','Collapse Tết banner');
    toggle.title=hint;toggle.setAttribute('aria-label',hint);
  }
  fold(read(collapseKey,false)===true);
  toggle.onclick=()=>{const compact=!panel.classList.contains('tz-small');fold(compact);write(collapseKey,compact)};
  $id('season-shop').before(panel);
  if('IntersectionObserver' in window){
    const watchBanner=new IntersectionObserver(([entry])=>panel.classList.toggle('tz-outside',!entry.isIntersecting));
    watchBanner.observe(panel);
  }
  let collection;
  function openGifts(){
    if(!collection){
      collection=makeDialog('tz-gifts');
      collection.setAttribute('aria-label',title);
      collection.onclick=e=>{
        const button=e.target.closest('button');
        if(!button)return;
        const id=button.dataset.tetProduct;
        if(button.dataset.action==='close'){collection.close();return}
        if(!id)return;
        const picked=byId(id);
        if(!picked||!max(picked.id)){paint();return}
        collection.close();moreInfo(picked);
      };
    }
    paint();
    if(!collection.open)collection.showModal();
    collection.querySelector('.ms-scroll').scrollTop=0;
  }
  function paint(){
    const picks=seasonPlan(localDay(),'tet').candidates.find(x=>x.key==='tet')?.picks||[];
    collection.innerHTML=`<section class="ms-panel">${head(title)}
    <div class="ms-scroll">${picks.length?picks.map(p=>{
      const src=previewURL(pad(p)?p.image:media(product(p.parent))[0]||p.image,160);
      return `<button class="tz-item" type="button" data-tet-product="${esc(p.id)}"><img src="${esc(src)}" alt="" width="80" height="80"><span><strong>${esc(pad(p)?modelName(p):p.title)}</strong><b>${esc(range(p))}</b></span>${arrow}</button>`;
    }).join(''):`<p>${t('Shop đang chuẩn bị các mẫu mới cho dịp Tết.','New items for Tết are coming soon.')}</p>`}</div>
    <div class="ms-foot">${btn('close',t('Tiếp tục xem cửa hàng','Continue shopping'),'ms-alt')}</div></section>`;
  }
  panel.querySelector('.tz-go').onclick=openGifts;
  document.addEventListener('shop:catalog',()=>{if(collection?.open)paint()});
}


// The admin feed and the original products share the storefront's existing grids.
const edits=()=>source.products.filter(p=>p.updated&&p.variants.length)
  .sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
let qtBase;
function syncHandmade(rows,blocked){
  const ui=handmadeUI();
  if(!ui)return;
  const {index,products,groups,latest,catalog,favorites}=ui;
  if(!qtBase){
    qtBase={latest:latest.slice(),items:new Map(products.map(x=>[x.id,x])),photo:catalog.pic,own:new Set()};
    catalog.pic=id=>{
      const p=product(id);
      return p?.updated&&p.images.length?file(p.images[0]):qtBase.photo(id);
    };
  }
  // Preserve any new products supplied by the original feed between renders.
  for(const p of products)if(!p.fromAdmin)qtBase.items.set(p.id,p);
  for(const id of qtBase.own){
    if(qtBase.items.has(id))index[id]=qtBase.items.get(id);
    else delete index[id];
  }
  qtBase.own.clear();
  const saved=new Set(book());
  const cards=rows.map(p=>{
    const groupName=p.category||'Khác';
    let group=groups.findIndex(name=>normal(name)===normal(groupName));
    if(group<0){
      group=groups.push(groupName)-1;
      const chip=document.createElement('button');
      chip.type='button';chip.className='chip category-image';chip.dataset.category=String(group);
      chip.setAttribute('aria-pressed','false');chip.textContent=groupName;
      $id('categories')?.append(chip);
    }
    const variants=Object.create(null),prices=[],colors=[];
    for(const v of p.variants){
      let label=[en&&v.modelEn||v.model,en&&v.sizeEn||v.size].filter(Boolean).join(' · ')||v.sku;
      if(variants[label])label+=' · '+v.sku;
      colors.push(label);variants[label]=[{price:v.price,sku:v.sku}];
      if(v.price!=null)prices.push(v.price);
    }
    const row={id:p.id,name:esc(getName(p)),description:[p.category,p.description,p.descriptionEn,p.name,p.nameEn].filter(Boolean).join(' '),
      group,colors,variants,liveOptions:p.variants.map(({id,sku,price})=>({id,sku,price})),formats:[''],prices:prices.length?prices:null,
      photos:[{file:p.id,label:colors[0]}],fromAdmin:true,inquiry:true};
    Object.defineProperty(index,p.id,{value:row,writable:true,enumerable:true,configurable:true});
    qtBase.own.add(p.id);
    if(saved.has(p.id))favorites.add(p.id);else favorites.delete(p.id);
    return row;
  });
  const originals=[...qtBase.items.values()].filter(p=>!blocked.has(p.id));
  products.splice(0,products.length,...cards,...originals);
  // The renderer already prefixes incoming cards before the six fallback IDs.
  const current=new Set(products.filter(p=>p.inquiry).map(p=>p.id));
  const rest=[...new Set([...qtBase.latest,...originals.map(p=>p.id)])].filter(id=>!blocked.has(id)&&!current.has(id)&&index[id]);
  latest.splice(0,latest.length,...rest);
  ui.render();
}
function miniLink(p){
  const a=document.createElement('a');
  a.href=linkFor(first(p.id));
  const im=document.createElement('img');im.loading='lazy';im.decoding='async';im.src=previewURL(file(p.images[0]));im.alt=getName(p);
  a.append(im);return a;
}
function miniCard(p){
  const x=first(p.id),wrap=document.createElement('div'),a=miniLink(p);
  wrap.className='v17-wrap';wrap.dataset.catalogItem=p.id;
  const card=en?a:document.createElement('article'),info=en?a:document.createElement('section');
  card.className='product v19-product';card.dataset.name=getName(p);
  if(!en)card.append(a,info);
  const amount=document.createElement('b'),title=document.createElement('strong');
  amount.className='v19-price';amount.textContent=range(x);
  title.title=getName(p);
  if(en)title.textContent=cardCaption(getName(p));
  else {const link=document.createElement('a');link.href=a.href;link.textContent=cardCaption(getName(p));title.append(link)}
  info.append(amount,title);
  const actions=document.createElement('div');actions.className='v19-card-actions';actions.dataset.sku=x.id;
  const saved=book().includes(x.id);
  actions.innerHTML=btn('newBuy',x.price==null?t('Hỏi giá','Ask shop'):t('Mua ngay','Buy now'),'v19-quick',`data-newbuy="${p.id}"`)+
    btn('newAdd',icon('bag'),'v19-add',`data-newadd="${p.id}" ${named(t('Thêm vào giỏ','Add to cart')+' · '+getName(p))}`)+
    btn('favorite',saved?'♥':'♡','v19-fav',`aria-pressed="${saved}" ${named(t('Yêu thích','Favorite')+' '+getName(p))}`);
  actions.querySelector('.v19-fav').onclick=()=>{saveFavorite(x);syncCards()};
  wrap.append(card,actions);return wrap;
}
function syncDecor(grid,rows,blocked){
  const q=normal($id('search')?.value),sort=$id('sort')?.value;
  const oldItems=grid.querySelectorAll('[data-catalog-item]');
  for(const node of oldItems)node.remove();
  const base=[...grid.children].filter(el=>!el.hidden&&!el.matches('.empty,.ch-replaced')&&el.querySelector('a[href]'));
  const priceOf=el=>{
    const x=findProduct(el.querySelector('a')?.getAttribute('href'));
    return x?.price??Infinity;
  };
  const hits=rows.filter(p=>{
    const x=first(p.id);
    if(!en&&typeof category==='string'&&category!=='Tất cả'&&category!==p.category)return false;
    if(!en&&typeof favOnly!=='undefined'&&favOnly&&!book().includes(x.id))return false;
    const text=normal([p.id,p.name,p.nameEn,p.category,p.description,p.descriptionEn,...p.variants.flatMap(v=>[v.sku,v.model,v.size,v.modelEn,v.sizeEn])].join(' '));
    if(q&&!q.split(/\s+/).every(word=>text.includes(word)))return false;
    const meta={...x,publishedAt:p.updated,category:p.category,price:Math.min(...p.variants.map(v=>v.price??Infinity))};
    return (en||!window.miniFilterV9||window.miniFilterV9(meta))&&(!window.miniFilterV20||window.miniFilterV20(meta));
  });
  const empty=grid.querySelector('.empty');
  if(empty)empty.hidden=!!hits.length;
  const asc=sort==='asc'||sort==='desc',sign=sort==='desc'?-1:1;
  for(const p of hits){
    const node=miniCard(p);
    const price=Math.min(...p.variants.map(v=>v.price??Infinity));
    const place=asc?base.findIndex(other=>sign*(priceOf(other)-price)>0):-1;
    if(asc&&place<0)grid.append(node);
    else if(asc){base[place].before(node);base.splice(place,0,node)}
    else if(base.length)base[0].before(node);
    else grid.append(node);
  }
  const n=grid.querySelectorAll(':scope > .v17-wrap:not([hidden]):not(.ch-replaced),:scope > .product:not([hidden]):not(.ch-replaced)').length;
  const label=$id(en?'results':'resultCount');
  if(label)label.textContent=en?n+' products':'· '+n+' mẫu';
}
function syncCards(){
  if(!qt)window.decorBrowse?.acceptCatalog?.(source);
  const grid=$id(qt?'grid':en?'enGrid':'products');
  if(!grid||!source.revision)return;
  const rows=edits(),blocked=new Set([...(source.hidden||[]),...rows.map(p=>p.id)]);
  if(qt)syncHandmade(rows,blocked);
  for(const a of document.querySelectorAll(qt?'.recent-card[href],.recent-grid a[href]':'.product a[href],a.product[href],.v19-mini[href]')){
    const card=a.closest('.v17-wrap')||a.closest('.product,.recent-card,.v19-mini');
    if(!card||card.hasAttribute('data-catalog-item'))continue;
    const id=originalId(a.getAttribute('href'));
    if(id)card.classList.toggle('ch-replaced',blocked.has(id));
  }
  if(!qt)syncDecor(grid,rows,blocked);
}
function saveFavorite(p){
  const key=qt?p.parent:p.id,ids=book();
  if(!qt&&!en&&typeof toggleFavorite==='function')toggleFavorite(key);
  else {
    const fresh=ids.includes(key)?ids.filter(x=>x!==key):[...ids,key];
    write(qt?'qt-favorites':'minidecor-favorites',fresh);
    if(qt){
      const ui=handmadeUI();
      if(ui){if(fresh.includes(key))ui.favorites.add(key);else ui.favorites.delete(key);ui.render()}
    }
  }
}
function watchCards(){
  const grid=$id(qt?'grid':en?'enGrid':'products');
  if(!grid)return;
  if(qt)document.addEventListener('bio-catalog',syncCards);
  else {
    // Never react to the cards we inserted ourselves.
    const observer=new MutationObserver(changes=>{
      if(changes.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches('[data-catalog-item],.catalog-band'))))syncCards();
    });
    observer.observe(grid,{childList:true});
    if(en)$id('search')?.addEventListener('input',syncCards);
  }
  syncCards();
}

// Cards remember a manual choice while they are mounted. A hold only previews it.
const previewAreas='article.card,.v17-wrap,.product,.recent-grid a,.recent-card,.v19-mini,.season-look,.v9-mini-card,.v9-card,.tz-item,.new-viewer [data-action="zoom"]';
const galleries=new WeakMap();
function installHoldPreview(){
  let current=null,blockTap=null;
  const cards=new WeakMap(),hold=430,frameTime=1300;
  const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function resolve(node){
    if(!node||node.closest('button:not(.tz-item,.season-look):not([data-action="zoom"]),input,select,textarea,video,[data-favorite],.ms-step'))return;
    const area=node.closest(previewAreas);
    if(!area||area.closest('.ms-sheet,.ms-preview,.ms-zoom,.cart,.ch-replaced'))return;
    const gallery=galleries.get(area);
    if(!gallery&&node.closest('button')&&!area.matches('.tz-item,.season-look'))return;
    const img=area.querySelector('img');
    if(!img)return;
    if(gallery)return {area,img,...gallery,index:gallery.position()};
    const link=area.matches('a[href]')?area:area.querySelector('a[href]');
    const x=first(area.dataset.look||area.dataset.tetProduct||area.dataset.catalogItem)||findProduct(link?.getAttribute('href'));
    if(!x)return;
    let card=cards.get(img);
    if(!card||card.images!==x.images||card.count!==x.images.length){
      if(card){dropTrack(card);card.mark?.remove()}
      const cover=img.getAttribute('src');
      if(!cover)return;
      const urls=[...new Set([img.src,...x.images.map(src=>new URL(previewURL(src),location.href).href)])];
      card={images:x.images,count:x.images.length,urls,index:0,cover};cards.set(img,card);
    }
    return {area,img,card,urls:card.urls,index:card.index};
  }
  function clearCycle(s){
    clearTimeout(s.next);clearTimeout(s.warm);
    if(s.loader)s.loader.onload=s.loader.onerror=null;
    s.ready=s.due=false;
  }
  function showCard(s,index,temporary=false){
    const {img,card,urls}=s;
    const src=index?urls[index]:card.cover;
    if(img.getAttribute('src')!==src)img.setAttribute('src',src);
    if((!temporary&&!index)||img.getBoundingClientRect().width<76){card.mark?.remove();card.mark=null;return}
    if(!card.mark){
      const mark=document.createElement('span');
      mark.className='ch-frame';mark.setAttribute('aria-hidden','true');
      img.parentElement.append(mark);card.mark=mark;
      const bounds=mark.offsetParent?.getBoundingClientRect(),rect=img.getBoundingClientRect();
      if(bounds){
        mark.style.left=Math.max(2,rect.left-bounds.left+6)+'px';
        mark.style.bottom=Math.max(2,bounds.bottom-rect.bottom+6)+'px';
      }
    }
    card.mark.textContent=(index+1)+' / '+urls.length;
  }
  function stop(skipClick=false){
    const s=current;
    if(!s)return;
    current=null;clearCycle(s);
    s.track?.remove();
    if(s.dragging)s.img.parentElement.classList?.remove('ch-drag');
    if(s.card&&s.swapped)showCard(s,s.card.index);
    s.img.classList.remove('ch-flip');
    if(skipClick)blockTap={node:s.area,until:Date.now()+750};
  }
  function stillHere(s){
    if(current!==s)return false;
    if(!s.img.isConnected||s.img.getBoundingClientRect().width===0||document.hidden){stop();return false}
    return true;
  }
  function paint(s){
    if(!s.ready||!s.due||!stillHere(s))return;
    s.index=s.buffer;s.ready=false;s.due=false;s.swapped=true;
    if(s.show)s.show(s.index);
    else showCard(s,s.index,true);
    s.img.classList.remove('ch-flip');void s.img.offsetWidth;s.img.classList.add('ch-flip');
    advance(s,frameTime);
  }
  function advance(s,delay){
    s.buffer=(s.index+1)%s.urls.length;
    s.next=setTimeout(()=>{if(!stillHere(s))return;s.running=true;s.due=true;paint(s)},delay);
    s.warm=setTimeout(function load(){
      if(!stillHere(s))return;
      const im=s.loader=new Image();
      im.onload=()=>{if(current===s){s.ready=true;paint(s)}};
      im.onerror=()=>{
        if(current!==s)return;
        s.buffer=(s.buffer+1)%s.urls.length;
        if(s.buffer===s.index)stop();
        else s.warm=setTimeout(load,180);
      };
      im.src=s.urls[s.buffer];
    },Math.min(180,delay));
  }
  function dropTrack(card){
    if(!card.track)return;
    clearTimeout(card.cleanup);card.track.remove();card.track=null;
  }
  function startDrag(s){
    clearCycle(s);
    s.dragging=true;s.img.classList.remove('ch-flip');
    const r=s.img.getBoundingClientRect();
    s.width=r.width;
    if(quiet?.matches)return;
    const track=document.createElement('span');
    track.className='ch-slide';track.setAttribute('aria-hidden','true');
    s.img.parentElement.append(track);
    const box=track.offsetParent?.getBoundingClientRect()||r;
    const look=getComputedStyle(s.img);
    Object.assign(track.style,{left:(r.left-box.left)+'px',top:(r.top-box.top)+'px',width:r.width+'px',height:r.height+'px',borderRadius:look.borderRadius});
    track.style.setProperty('--fit',look.objectFit==='contain'?'contain':'cover');
    track.style.setProperty('--from','url('+JSON.stringify(s.urls[s.index])+')');
    s.track=track;
    s.img.parentElement.classList?.add('ch-drag');
  }
  function slide(s,dx){
    const dir=dx<0?1:-1;
    if(dir!==s.dir){
      s.dir=dir;
      s.to=(s.index+dir+s.urls.length)%s.urls.length;
      if(s.track){
        s.track.style.setProperty('--side',dir*100+'%');
        s.track.style.setProperty('--to','url('+JSON.stringify(s.urls[s.to])+')');
      }
    }
    s.track?.style.setProperty('--shift',Math.max(-s.width,Math.min(dx,s.width))+'px');
  }
  function finishDrag(s,dx,dy){
    slide(s,dx);
    const commit=Math.abs(dx)>=Math.max(20,Math.min(42,s.width*.17))&&Math.abs(dx)>Math.abs(dy)*1.15;
    const {track,card,img}=s;
    if(commit){
      const previous=card.index,chosen=s.to;
      card.index=chosen;
      // A bad file must not leave a product with a broken cover.
      const failed=()=>{
        if(card.index===chosen&&img.src===s.urls[chosen]){
          card.index=previous;showCard(s,previous);dropTrack(card);
        }
      };
      const clean=()=>{img.removeEventListener('error',failed);img.removeEventListener('load',clean)};
      img.addEventListener('load',clean);
      img.addEventListener('error',failed,{once:true});
      showCard(s,chosen);
      s.swapped=false;
    }
    if(track){
      s.track=null;card.track=track;
      track.classList.add('ch-settle');
      track.style.setProperty('--shift',commit?(-s.dir*s.width)+'px':'0px');
      card.cleanup=setTimeout(()=>dropTrack(card),215);
    }
    stop(true);
  }
  function arm(e,pressed){
    if(e.isPrimary===false||e.button>0){stop();return}
    const found=resolve(e.target);
    if(!found||found.urls.length<2){stop();return}
    if(current?.area!==found.area){
      stop();
      current={...found,id:e.pointerId,mouse:e.pointerType==='mouse'};
      advance(current,hold);
    }
    if(!pressed)return;
    const s=current;
    Object.assign(s,{down:Date.now(),x:e.clientX,y:e.clientY,id:e.pointerId,mouse:e.pointerType==='mouse'});
    // Product details already handle swipes. Only the image on a listing owns a drag.
    s.swipe=!!s.card&&s.img===e.target&&!s.area.matches('.tz-item');
    if(s.swipe){
      if(s.mouse){clearCycle(s);advance(s,hold)}
      dropTrack(s.card);
      if(s.mouse&&s.img.setPointerCapture)try{s.img.setPointerCapture(e.pointerId)}catch{}
    }
  }
  function motion(e){
    const s=current;
    if(!s?.down||s.id!==e.pointerId)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.dragging){
      if(Math.max(Math.abs(dx),Math.abs(dy))<10)return;
      if(!s.swipe||Math.abs(dx)<Math.abs(dy)*1.25){stop(true);return}
      startDrag(s);
    }
    slide(s,dx);
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||e.buttons||quiet?.matches||current?.down)return;
    if(current?.area.contains(e.target)&&!e.target.closest('button'))return;
    arm(e,false);
  },true);
  document.addEventListener('pointerout',e=>{
    if(current?.mouse&&!(current.down&&current.swipe)&&!current.area.contains(e.relatedTarget))stop(!!current.down&&Date.now()-current.down>=hold);
  },true);
  document.addEventListener('pointerdown',e=>{blockTap=null;arm(e,true)},true);
  document.addEventListener('pointermove',motion,{passive:true,capture:true});
  document.addEventListener('pointerup',e=>{
    motion(e);
    const s=current;
    if(!s||s.id!==e.pointerId)return;
    if(s.dragging){finishDrag(s,e.clientX-s.x,e.clientY-s.y);return}
    stop(!!s.down&&(Date.now()-s.down>=hold||(!s.mouse&&s.running)));
  },true);
  document.addEventListener('pointercancel',()=>stop(),true);
  document.addEventListener('contextmenu',e=>{
    if(current&&!current.mouse&&current.area.contains(e.target))e.preventDefault();
  },true);
  document.addEventListener('dragstart',e=>{
    if(current?.down&&current.area.contains(e.target)&&(current.swipe||current.running))e.preventDefault();
  },true);
  document.addEventListener('click',e=>{
    if((e.detail!==0||e.pointerType)&&blockTap&&Date.now()<=blockTap.until&&blockTap.node.contains(e.target)){
      e.preventDefault();e.stopImmediatePropagation();
    }
    blockTap=null;stop();
  },true);
  document.addEventListener('scroll',e=>{
    if(current&&!e.target?.classList?.contains('new-strip'))stop(!!current.down);
  },{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>stop());
  document.addEventListener('close',()=>stop(),true);
  window.addEventListener('blur',()=>stop());
  window.addEventListener('pagehide',()=>stop());
}


let chooseShared;
const entryURL=new URL(location.href);
const aliasKey=entryURL.searchParams.get('san-pham');
const target=entryURL.searchParams.get('sp')||aliasKey||entryURL.searchParams.get('product');
let routed=false,obtained=false,lastFetched=0,fetching;
const originalLinks=new Map();
for(const p of initial.products){
  for(const v of [p.url,p.urlEn,...p.variants.flatMap(v=>[v.url,v.urlEn])]){
    if(v){const path=cleanPath(new URL(v,location.origin).pathname);if(path&&path!=='/en')originalLinks.set(path,p.id)}
  }
}
function originalId(href){
  if(!href||href.startsWith('#'))return;
  try{
    const u=new URL(href,location.href);
    if(u.origin===location.origin)return originalLinks.get(cleanPath(u.pathname));
  }catch{}
}
function freshLine(p){
  if(!p)return null;
  return byId(p.id)||first(p.id)||first(p.parent);
}
function ensureLine(p){
  const x=freshLine(p);
  if(!x){notify(t('Sản phẩm đã được ẩn.','Product unavailable.'));return null}
  return x;
}
function priceNotice(){
  const rule=policy();
  if(!en){
    const copy=offerLine();
    if(!qt){
      const h=document.querySelector('body>header');
      if(h)h.textContent=copy;
      if(offer)offer.querySelector('strong').textContent=copy;
    }else if(typeof offerPolicy!=='undefined'){
      offerPolicy={...rule,freeAbove:freeAbove(rule),startAt:rule.start,endAt:rule.end};
      if(typeof refreshOfferBanner==='function')refreshOfferBanner();
    }
  }
}
function route(){
  if(routed)return;
  if(target&&first(target)){routed=true;moreInfo(first(target));return}
  const old=initial.products.find(p=>p.id===originalId(location.href));
  if(!old&&!target)return;
  if((source.hidden||[]).includes(old?.id)||(obtained&&target&&!first(target))){
    routed=true;
    const inactive=makeDialog('ms-detail');
    inactive.innerHTML=`<div class="ms-panel"><div class="ms-scroll"><h2>${t('Sản phẩm tạm ngừng bán','Product unavailable')}</h2><a href="${home}">${t('Xem sản phẩm khác','Continue shopping')}</a></div></div>`;
    inactive.addEventListener('cancel',e=>e.preventDefault());
    inactive.showModal();return;
  }
  if(old&&!entryURL.hash&&first(old.id)){routed=true;moreInfo(findProduct(location.href)||first(old.id))}
}
function install(sourceData){
  const prev=source;
  if(!valid(sourceData)||sourceData.revision<prev.revision)return;
  source=sourceData;flatten();page=findProduct(location.href);
  if(qt)readCart();
  coupon=null;clearTimeout(timer);
  if(sheet.open){
    if(focusItem&&(!byId(focusItem.id)||customMix(focusItem)||missingMix()))sheet.close();
    else{
      focusItem=byId(focusItem?.id);
      values=onlyKnown(values);repaint();
      notify(t('Shop vừa cập nhật. Vui lòng kiểm tra lại giá.','Catalog updated. Check your totals.'));
    }
  }
  if(preview.open)preview.close();
  if(detail.open){
    const p=byId(detail.dataset.variant)||first(detail.dataset.product);
    if(p)moreInfo(p,detail.dataset.chosen==='yes');
    else {detail.close();notify(t('Sản phẩm vừa ngừng bán.','Product unavailable.'))}
  }
  syncCards();countNow();priceNotice();updateDock();route();
  if(document.dispatchEvent)document.dispatchEvent(new Event('shop:catalog'));
}
let initialRetries=0;
async function syncStore(){
  if(fetching)return fetching;
  if(Date.now()-lastFetched<8000)return;
  lastFetched=Date.now();
  fetching=(async()=>{
    try{
      // Always refresh on the first visit. Later checks only need a body when the admin revision changes.
      const since=obtained&&source.revision>0?source.revision:null;
      const response=await fetch(api+'/catalog'+(since?'?since='+since:''),{cache:'no-store',referrerPolicy:'no-referrer'});
      if(response.ok)readInterest(response);
      if(response.status===204&&since){route();return}
      if(!response.ok)throw Error('offline');
      const data=await response.json();if(!valid(data))throw Error('invalid');
      obtained=true;write(cacheKey,data);
      if(source.revision!==data.revision||source.policy.freeAbove!==data.policy.freeAbove)install(data);
      route();
    }catch{
      if(!obtained && !document.hidden && initialRetries++ < 3)setTimeout(()=>syncStore(),10500);
      if(target&&!first(target))notify(t('Chưa tải được sản phẩm. Vui lòng thử lại.','Unable to refresh. Try again.'));
    }finally{fetching=null}
  })();
  return fetching;
}
function contactNumber(){
  const raw=en?'+'+intl:phone;
  const spaced=(en?'+84 '+phone.slice(1,4):phone.slice(0,4))+' '+phone.slice(4,7)+' '+phone.slice(7);
  return `<div class="shop-number"><div><span>Zalo</span><strong translate="no">${spaced}</strong></div>
    <button type="button" data-copy-shop="${raw}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/></svg>${t('Sao chép số','Copy number')}</button></div>`;
}
function installContact(){
  const homePage=['','/en'].includes(cleanPath(location.pathname))&&!page&&!target;
  const anchor=document.querySelector(qt?'.bio-home':'main .nav');
  if(anchor&&homePage){
    const holder=document.createElement('div');
    holder.className='shop-phone-home';
    holder.id='shop-phone';
    document.querySelectorAll('a[href="#contactV10"]').forEach(a=>a.href='#shop-phone');
    holder.innerHTML=contactNumber();
    const banner=$id('tet27')||$id('season-shop');
    if(banner)banner.before(holder);
    else if(qt)anchor.before(holder);else anchor.after(holder);
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-copy-shop]');
    if(!b)return;
    const field=b.parentElement.querySelector('strong');
    try{
      await navigator.clipboard.writeText(b.dataset.copyShop);
      notify(t('Đã sao chép số Zalo','Number copied'));
    }catch{
      const range=document.createRange();range.selectNodeContents(field);
      const sel=window.getSelection();sel?.removeAllRanges();sel?.addRange(range);
      notify(t('Nhấn giữ số để sao chép','Press and hold the number to copy'));
    }
  });
}
function bridge(){
  body.classList.add('ms-store',qt?'ch-qt':'ch-md');
  window.MiniShop={cart:showCart,buy:p=>{const x=ensureLine(p);if(x)buy(x)},add:p=>{const x=ensureLine(p);if(x)add(x)},decorate:(a,p)=>{const x=freshLine(p);if(x)decorate(a,x)}};
  if(!qt){
    if(!en&&typeof openCart==='function')window.openCart=showCart;
    for(const a of document.querySelectorAll('.v19-card-actions[data-sku]')){const p=byId(a.dataset.sku);if(p)decorate(a,p)}
    if(page&&!target)productTools();else if(!page)searchTools();
    window.miniStockRequest?.then(()=>{if(sheet.open)repaint();updateDock()}).catch(()=>{});
  }
  catalogSearch();
  installPhotoSharing();
  watchCards();
  installHoldPreview();
  countNow();priceNotice();route();
  document.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button>0)return;
    const b=e.target.closest('button');
    const a=e.target.closest('a[href]')||(!b&&e.target.closest('.card h3,.product h3,.product h2')?.querySelector('a[href]'));
    const cancel=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(a){
      const href=a.getAttribute('href'),row=findProduct(href);
      if(row){
        if(!target&&page&&row.parent===page.parent&&a.closest('.gx-variant-picker'))return;
        cancel();moreInfo(row);return;
      }
      const previous=originalId(href);
      if(previous){
        cancel();
        if(first(previous))moreInfo(first(previous));
        else notify(t('Sản phẩm đã được ẩn.','Product unavailable.'));
        return;
      }
    }
    if(!b)return;
    const d=b.dataset;
    if(d.show){cancel();moreInfo(first(d.show));return}
    const k=d.newadd||d.newbuy||d.buyNow||d.quickAdd;
    if(k){
      cancel();const p=first(k);
      if(!p)return notify(t('Sản phẩm đã được ẩn.','Product unavailable.'));
      if(d.newadd||d.quickAdd)add(p);else buy(p);return;
    }
    if(qt&&page&&b.closest('.qt-item')&&(d.swatch!==undefined||d.inlineFormat!==undefined)&&family(page).length>1){
      const active=document.querySelector('.qt-strip [data-swatch][aria-pressed=true]');
      const model=modelSet(page).models[Number(d.swatch??active?.dataset.swatch??0)];
      if(model){
        const variants=modelSet(model).variants;
        const line=variants[Number(d.inlineFormat??0)]||model;
        cancel();start(line,'buy',d.inlineFormat!==undefined||variants.length===1);revealSku(line.id);return;
      }
    }
    if(qt&&page&&b.hasAttribute('data-start')&&b.closest('.qt-item')){
      cancel();
      const chosen=document.querySelector('.qt-strip [data-swatch][aria-pressed=true]'),format=document.querySelector('.qt-inline [data-inline-format][aria-pressed=true]');
      const model=chosen?modelSet(page).models[+chosen.dataset.swatch]:page;
      const line=format&&model?modelSet(model).variants[+format.dataset.inlineFormat]:model;
      if(d.start==='cart'&&!page.productGroup)add(page);
      else start(line||page,d.start==='cart'?'add':'buy',!!format||!!chosen&&modelSet(line||page).variants.length===1);
      return;
    }
    if(qt&&b.hasAttribute('data-cart')){cancel();showCart();return}
    if(!qt&&b.matches('#cartTop,#cartBottom,#add,#addProduct,#buyNow,#v6Cart,#v6Buy,#quickFromCart,button[onclick="openCart()"]')){
      cancel();
      if(current()&&['buyNow','v6Buy'].includes(b.id))return buy(current());
      if(current()&&['addProduct','add','v6Cart'].includes(b.id))return add(current());
      showCart();
    }
  },true);
  window.addEventListener('storage',e=>{if(e.key===cartKey){countNow();if(sheet.open&&mode==='cart'){values=readCart();repaint()}}});
  window.addEventListener('pageshow',()=>{countNow();syncStore()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncStore()});
  setInterval(()=>{if(!document.hidden)syncStore()},60000);
  syncStore();
  mountThemes();
  installContact();
  if(!qt&&$id('season-shop')){
    const search=$id('search')?.closest('.v13-search-sticky,.sticky');
    const anchor=$id('shop-phone')||$id('tet27')||$id('season-shop');
    if(search&&anchor){
      search.classList.add('ms-top-search');
      anchor.before(search);
      const hits=document.querySelector('.ms-hits');
      if(hits)search.after(hits);
    }
  }
}


bridge();window.commonStoreMounted=true;
})(id=>typeof byId==='object'?byId[id]:null,()=>typeof products==='undefined'||typeof newProductIds==='undefined'||typeof render!=='function'||productId!==null?null:
    ({index:byId,products,latest:newProductIds,catalog:bioCatalog,groups:categories,favorites,render}));

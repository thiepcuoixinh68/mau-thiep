/* ===== CẤU HÌNH CỬA HÀNG ===== */
const SHOP = {
  name: "Thiệp Cưới Linh Anh",
  zalo: "0985718237",            // số Zalo
  phone: "0985718237",
  address: "Số 3, ngách 76, ngõ 29 Phố Trạm, Long Biên, Hà Nội",
  logo: "images/avatar-linh-anh.png",// logo: bỏ file vào images/ rồi ghi đường dẫn, ví dụ "images/logo.png". Để "" thì hiện chữ tên cửa hàng
  showName: true,
  // Link Google Sheet đã "Phát hành lên web" dạng CSV (xem hướng dẫn). Để "" nếu chưa dùng Sheet.
  sheetUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ4I7xPT-QfbZChiAJ9fW_yxzWBv4Ws3TsUxPTXHLZPou3NmMJHxZx_jBeGcIgH3Iz1ZBoQeo8WJCkM/pub?gid=381929527&single=true&output=tsv",
  tagOrder: ["Hồng","Xanh dương","Xanh lá","Hoa dại","Kem","Thiệp HD","Thiệp HT","Thiệp TP","Thiêp TV"],
    tabs: ["ALL Thiệp HD","Thiệp HD Gấp 3","Thiệp Phong Bì","Tất cả"],
  /* ===== NHÓM (các nút ở hàng tab) =====
     "Tên tab": "Thiệp HD"            → lấy mọi mẫu có tag là "Thiệp HD"
     "Tên tab": [ danh sách mã ]      → ghi mã giống phần màu bên dưới (có thể dùng "520-540")
     Tab "Tất cả" luôn hiện toàn bộ mẫu. Nhớ thêm tên tab vào dòng tabs ở trên. */
  sets: {
    "ALL Thiệp HD": "Thiệp HD",
    "Thiệp HD Gấp 3": ["HD 606 - TN 606","HD 525 - TN 525"],
    "Thiệp Phong Bì": ["B 237","B 236"]
  },
  /* ===== PHÂN MÀU (hiện trong phễu lọc) =====
     Mỗi màu là 1 danh sách mã. Cách ghi mã (viết ngắn, KHÔNG cần ghi đủ tên):
       520              → mọi mẫu có số 520 (HD 520, hoặc HD 525 - TN 525 nếu ghi 525)
       "HD 520"         → đúng mẫu HD 520
       "520-540"        → tất cả mẫu số từ 520 đến 540 (cả HD lẫn TN)
       "HD 520-540"     → chỉ mẫu HD số từ 520 đến 540
       "B 237"          → mẫu B 237
     Một mẫu có thể nằm trong nhiều màu. Mẫu không ghi ở đâu thì không hiện khi lọc màu.
     Muốn thêm màu mới: thêm 1 dòng "Tên màu": [ ... ], (dòng cuối không cần dấu phẩy). */
  colors: {
    "Hồng":       ["HD 606 - TN 606", "HD 520", "521-523"],
    "Xanh dương": ["HD 525 - TN 525", "B 237"],
    "Xanh lá":    [],
    "Kem":        []
  },
  // (không bắt buộc) chấm màu nhỏ cạnh tên màu trong phễu lọc
  colorHex: {"Hồng":"#f4a6b8","Xanh dương":"#8fb8e8","Xanh lá":"#9cc59a","Kem":"#f1e6cf"},
  // LOẠI GIẤY và BẢNG GIÁ CHUNG theo số lượng. Mỗi mức: [từ bao nhiêu thiệp trở lên, giá 1 thiệp]
  // (các mức giá dưới đây là SỐ MẪU để chạy thử, hãy thay bằng giá thật của bạn)
  // Chỉ có 1 loại giấy thì xóa dòng còn lại, ô chọn giấy sẽ tự ẩn.
  papers: [
    {name:"Giấy thường", tiers:[[100,2000],[200,1800],[300,1700],[400,1600],[500,1500]]},
    {name:"Giấy ánh kim", tiers:[[100,2200],[200,2000],[300,1900],[400,1800],[500,1700]]}
  ],
  defaultQty: 100,               // số lượng mặc định
  defaultDesc: "Chọn loại giấy và số lượng để xem giá ngay bên dưới.",  // hiện khi mẫu không có desc riêng
  perks: [["🚚","Giao toàn quốc"],["🎨","Thiết kế miễn phí"],["✨","In test trước"]]
};

/* ===== DANH SÁCH MẪU THIỆP =====
   Muốn THÊM mẫu: copy 1 dòng {...} rồi dán thêm, nhớ có dấu phẩy cuối dòng.
   Muốn SỬA tên/giá/nhóm: sửa chữ trong dòng đó.
   Muốn XÓA mẫu: xóa cả dòng.
   Muốn thêm CHỮ GIỚI THIỆU CHI TIẾT cho mẫu: thêm  detail:["Đoạn 1","- Ý gạch đầu dòng","- Ý khác","Đoạn 2"]
   (mỗi phần trong ngoặc kép là 1 dòng; dòng bắt đầu bằng "- " sẽ thành gạch đầu dòng; các dòng cách nhau bằng dấu phẩy)
   Muốn mẫu nào có GIÁ RIÊNG: thêm  papers:[{name:"Giấy thường",tiers:[[100,3000],[200,2600]]},{name:"Giấy ánh kim",tiers:[[100,4000],[200,3500]]}]
   (mẫu không có papers thì dùng bảng giá chung ở SHOP.papers)
   img: ảnh chính trong thư mục images/
   imgs: (không bắt buộc) nhiều ảnh chi tiết, ví dụ imgs:["images/a.jpg","images/b.jpg"] */
const TEMPLATES = [
  {id:"HD 606 - TN 606", name:"Thiệp HD 606 - TN 606", tag:"Thiệp HD", img:"images/Thiệp HD/HD 606 - TN 606.jpg", desc:""},
  {id:"B 237", name:"Thiệp B 237", tag:"Thiệp HD", img:"images/Thiệp HD/B 237.jpg", desc:""},
  {id:"B 236", name:"Thiệp B 236", tag:"Thiệp HD", img:"images/Thiệp HD/B 236.jpg", desc:""},
  {id:"B 241", name:"Thiệp B 241", tag:"Thiệp HD", img:"images/Thiệp HD/B 241.jpg", desc:""},
  {id:"B 240", name:"Thiệp B 240", tag:"Thiệp HD", img:"images/Thiệp HD/B 240.jpg", desc:""},
  {id:"B 239", name:"Thiệp B 239", tag:"Thiệp HD", img:"images/Thiệp HD/B 239.jpg", desc:""},
  {id:"B 238", name:"Thiệp B 238", tag:"Thiệp HD", img:"images/Thiệp HD/B 238.jpg", desc:""},
  {id:"HD 520", name:"Thiệp HD 520", tag:"Thiệp HD", img:"images/Thiệp HD/HD 520.jpg", desc:""},
  {id:"HD 521", name:"Thiệp HD 521", tag:"Thiệp HD", img:"images/Thiệp HD/HD 521.jpg", desc:""},
  {id:"HD 522", name:"Thiệp HD 522", tag:"Thiệp HD", img:"images/Thiệp HD/HD 522.jpg", desc:""},
  {id:"HD 523", name:"Thiệp HD 523", tag:"Thiệp HD", img:"images/Thiệp HD/HD 523.jpg", desc:""},
  {id:"HD 524", name:"Thiệp HD 524", tag:"Thiệp HD", img:"images/Thiệp HD/HD 524.jpg", desc:""},
  {id:"HD 525 - TN 525", name:"Thiệp HD 525 - TN 525", tag:"Thiệp HD", img:"images/Thiệp HD/HD 525 - TN 525.jpg", desc:""},
  {id:"HD 526 - TN 526", name:"Thiệp HD 526 - TN 526", tag:"Thiệp HD", img:"images/Thiệp HD/HD 526 - TN 526.jpg", desc:""},
  {id:"HD 527 - TN 527", name:"Thiệp HD 527 - TN 527", tag:"Thiệp HD", img:"images/Thiệp HD/HD 527 - TN 527.jpg", desc:""},
  {id:"HD 528 - TN 528", name:"Thiệp HD 528 - TN 528", tag:"Thiệp HD", img:"images/Thiệp HD/HD 528 - TN 528.jpg", desc:""},
  {id:"HD 529 - TN 529", name:"Thiệp HD 529 - TN 529", tag:"Thiệp HD", img:"images/Thiệp HD/HD 529 - TN 529.jpg", desc:""},
  {id:"HD 530 - TN 530", name:"Thiệp HD 530 - TN 530", tag:"Thiệp HD", img:"images/Thiệp HD/HD 530 - TN 530.jpg", desc:""},
  {id:"HD 531 - TN 531", name:"Thiệp HD 531 - TN 531", tag:"Thiệp HD", img:"images/Thiệp HD/HD 531 - TN 531.jpg", desc:""},
  {id:"HD 532 - TN 532", name:"Thiệp HD 532 - TN 532", tag:"Thiệp HD", img:"images/Thiệp HD/HD 532 - TN 532.jpg", desc:""},
  {id:"HD 533 - TN 533", name:"Thiệp HD 533 - TN 533", tag:"Thiệp HD", img:"images/Thiệp HD/HD 533 - TN 533.jpg", desc:""},
  {id:"HD 534 - TN 534", name:"Thiệp HD 534 - TN 534", tag:"Thiệp HD", img:"images/Thiệp HD/HD 534 - TN 534.jpg", desc:""},
  {id:"HD 535 - TN 535", name:"Thiệp HD 535 - TN 535", tag:"Thiệp HD", img:"images/Thiệp HD/HD 535 - TN 535.jpg", desc:""},
  {id:"HD 536 - TN 536", name:"Thiệp HD 536 - TN 536", tag:"Thiệp HD", img:"images/Thiệp HD/HD 536 - TN 536.jpg", desc:""},
  {id:"HD 537 - TN 537", name:"Thiệp HD 537 - TN 537", tag:"Thiệp HD", img:"images/Thiệp HD/HD 537 - TN 537.jpg", desc:""},
  {id:"HD 538 - TN 538", name:"Thiệp HD 538 - TN 538", tag:"Thiệp HD", img:"images/Thiệp HD/HD 538 - TN 538.jpg", desc:""},
  {id:"HD 539 - TN 539", name:"Thiệp HD 539 - TN 539", tag:"Thiệp HD", img:"images/Thiệp HD/HD 539 - TN 539.jpg", desc:""},
  {id:"HD 540 - TN 540", name:"Thiệp HD 540 - TN 540", tag:"Thiệp HD", img:"images/Thiệp HD/HD 540 - TN 540.jpg", desc:""},
  {id:"HD 541 - TN 541", name:"Thiệp HD 541 - TN 541", tag:"Thiệp HD", img:"images/Thiệp HD/HD 541 - TN 541.jpg", desc:""},
  {id:"HD 542 - TN 542", name:"Thiệp HD 542 - TN 542", tag:"Thiệp HD", img:"images/Thiệp HD/HD 542 - TN 542.jpg", desc:""},
  {id:"HD 543 - TN 543", name:"Thiệp HD 543 - TN 543", tag:"Thiệp HD", img:"images/Thiệp HD/HD 543 - TN 543.jpg", desc:""},
  {id:"HD 544 - TN 544", name:"Thiệp HD 544 - TN 544", tag:"Thiệp HD", img:"images/Thiệp HD/HD 544 - TN 544.jpg", desc:""},
  {id:"HD 545 - TN 545", name:"Thiệp HD 545 - TN 545", tag:"Thiệp HD", img:"images/Thiệp HD/HD 545 - TN 545.jpg", desc:""},
  {id:"HD 546 - TN 546", name:"Thiệp HD 546 - TN 546", tag:"Thiệp HD", img:"images/Thiệp HD/HD 546 - TN 546.jpg", desc:""},
  {id:"HD 547 - TN 547", name:"Thiệp HD 547 - TN 547", tag:"Thiệp HD", img:"images/Thiệp HD/HD 547 - TN 547.jpg", desc:""},
  {id:"HD 548 - TN 548", name:"Thiệp HD 548 - TN 548", tag:"Thiệp HD", img:"images/Thiệp HD/HD 548 - TN 548.jpg", desc:""},
  {id:"HD 549 - TN 549", name:"Thiệp HD 549 - TN 549", tag:"Thiệp HD", img:"images/Thiệp HD/HD 549 - TN 549.jpg", desc:""},
  {id:"HD 550 - TN 550", name:"Thiệp HD 550 - TN 550", tag:"Thiệp HD", img:"images/Thiệp HD/HD 550 - TN 550.jpg", desc:""},
  {id:"HD 551 - TN 551", name:"Thiệp HD 551 - TN 551", tag:"Thiệp HD", img:"images/Thiệp HD/HD 551 - TN 551.jpg", desc:""},
  {id:"HD 552 - TN 552", name:"Thiệp HD 552 - TN 552", tag:"Thiệp HD", img:"images/Thiệp HD/HD 552 - TN 552.jpg", desc:""},
  {id:"HD 553 - TN 553", name:"Thiệp HD 553 - TN 553", tag:"Thiệp HD", img:"images/Thiệp HD/HD 553 - TN 553.jpg", desc:""},
  {id:"HD 554 - TN 554", name:"Thiệp HD 554 - TN 554", tag:"Thiệp HD", img:"images/Thiệp HD/HD 554 - TN 554.jpg", desc:""},
  {id:"HD 555 - TN 555", name:"Thiệp HD 555 - TN 555", tag:"Thiệp HD", img:"images/Thiệp HD/HD 555 - TN 555.jpg", desc:""},
  {id:"HD 556 - TN 556", name:"Thiệp HD 556 - TN 556", tag:"Thiệp HD", img:"images/Thiệp HD/HD 556 - TN 556.jpg", desc:""},
  {id:"HD 557 - TN 557", name:"Thiệp HD 557 - TN 557", tag:"Thiệp HD", img:"images/Thiệp HD/HD 557 - TN 557.jpg", desc:""},
  {id:"HD 558 - TN 558", name:"Thiệp HD 558 - TN 558", tag:"Thiệp HD", img:"images/Thiệp HD/HD 558 - TN 558.jpg", desc:""},
  {id:"HD 559 - TN 559", name:"Thiệp HD 559 - TN 559", tag:"Thiệp HD", img:"images/Thiệp HD/HD 559 - TN 559.jpg", desc:""},
  {id:"HD 560 - TN 560", name:"Thiệp HD 560 - TN 560", tag:"Thiệp HD", img:"images/Thiệp HD/HD 560 - TN 560.jpg", desc:""},
  {id:"HD 561 - TN 561", name:"Thiệp HD 561 - TN 561", tag:"Thiệp HD", img:"images/Thiệp HD/HD 561 - TN 561.jpg", desc:""},
  {id:"HD 562 - TN 562", name:"Thiệp HD 562 - TN 562", tag:"Thiệp HD", img:"images/Thiệp HD/HD 562 - TN 562.jpg", desc:""},
  {id:"HD 563 - TN 563", name:"Thiệp HD 563 - TN 563", tag:"Thiệp HD", img:"images/Thiệp HD/HD 563 - TN 563.jpg", desc:""},
  {id:"HD 564 - TN 564", name:"Thiệp HD 564 - TN 564", tag:"Thiệp HD", img:"images/Thiệp HD/HD 564 - TN 564.jpg", desc:""},
  {id:"HD 565 - TN 565", name:"Thiệp HD 565 - TN 565", tag:"Thiệp HD", img:"images/Thiệp HD/HD 565 - TN 565.jpg", desc:""},
  {id:"HD 566 - TN 566", name:"Thiệp HD 566 - TN 566", tag:"Thiệp HD", img:"images/Thiệp HD/HD 566 - TN 566.jpg", desc:""},
  {id:"HD 567 - TN 567", name:"Thiệp HD 567 - TN 567", tag:"Thiệp HD", img:"images/Thiệp HD/HD 567 - TN 567.jpg", desc:""},
  {id:"HD 568 - TN 568", name:"Thiệp HD 568 - TN 568", tag:"Thiệp HD", img:"images/Thiệp HD/HD 568 - TN 568.jpg", desc:""},
  {id:"HD 569 - TN 569", name:"Thiệp HD 569 - TN 569", tag:"Thiệp HD", img:"images/Thiệp HD/HD 569 - TN 569.jpg", desc:""},
  {id:"HD 570 - TN 570", name:"Thiệp HD 570 - TN 570", tag:"Thiệp HD", img:"images/Thiệp HD/HD 570 - TN 570.jpg", desc:""},
  {id:"HD 571 - TN 571", name:"Thiệp HD 571 - TN 571", tag:"Thiệp HD", img:"images/Thiệp HD/HD 571 - TN 571.jpg", desc:""},
  {id:"HD 572 - TN 572", name:"Thiệp HD 572 - TN 572", tag:"Thiệp HD", img:"images/Thiệp HD/HD 572 - TN 572.jpg", desc:""},
  {id:"HD 573 - TN 573", name:"Thiệp HD 573 - TN 573", tag:"Thiệp HD", img:"images/Thiệp HD/HD 573 - TN 573.jpg", desc:""},
  {id:"HD 574 - TN 574", name:"Thiệp HD 574 - TN 574", tag:"Thiệp HD", img:"images/Thiệp HD/HD 574 - TN 574.jpg", desc:""},
  {id:"HD 575 - TN 575", name:"Thiệp HD 575 - TN 575", tag:"Thiệp HD", img:"images/Thiệp HD/HD 575 - TN 575.jpg", desc:""},
  {id:"HD 576 - TN 576", name:"Thiệp HD 576 - TN 576", tag:"Thiệp HD", img:"images/Thiệp HD/HD 576 - TN 576.jpg", desc:""},
  {id:"HD 577 - TN 577", name:"Thiệp HD 577 - TN 577", tag:"Thiệp HD", img:"images/Thiệp HD/HD 577 - TN 577.jpg", desc:""},
  {id:"HD 578 - TN 578", name:"Thiệp HD 578 - TN 578", tag:"Thiệp HD", img:"images/Thiệp HD/HD 578 - TN 578.jpg", desc:""},
  {id:"HD 579 - TN 579", name:"Thiệp HD 579 - TN 579", tag:"Thiệp HD", img:"images/Thiệp HD/HD 579 - TN 579.jpg", desc:""},
  {id:"HD 580 - TN 580", name:"Thiệp HD 580 - TN 580", tag:"Thiệp HD", img:"images/Thiệp HD/HD 580 - TN 580.jpg", desc:""},
  {id:"HD 589 - TN 589", name:"Thiệp HD 589 - TN 589", tag:"Thiệp HD", img:"images/Thiệp HD/HD 589 - TN 589.jpg", desc:""},
  {id:"HD 590 - TN 590", name:"Thiệp HD 590 - TN 590", tag:"Thiệp HD", img:"images/Thiệp HD/HD 590 - TN 590.jpg", desc:""},
  {id:"HD 591 - TN 591", name:"Thiệp HD 591 - TN 591", tag:"Thiệp HD", img:"images/Thiệp HD/HD 591 - TN 591.jpg", desc:""},
  {id:"HD 592 - TN 592", name:"Thiệp HD 592 - TN 592", tag:"Thiệp HD", img:"images/Thiệp HD/HD 592 - TN 592.jpg", desc:""},
  {id:"HD 593 - TN 593", name:"Thiệp HD 593 - TN 593", tag:"Thiệp HD", img:"images/Thiệp HD/HD 593 - TN 593.jpg", desc:""},
  {id:"HD 594 - TN 594", name:"Thiệp HD 594 - TN 594", tag:"Thiệp HD", img:"images/Thiệp HD/HD 594 - TN 594.jpg", desc:""},
  {id:"HD 595 - TN 595", name:"Thiệp HD 595 - TN 595", tag:"Thiệp HD", img:"images/Thiệp HD/HD 595 - TN 595.jpg", desc:""},
  {id:"HD 597 - TN 597", name:"Thiệp HD 597 - TN 597", tag:"Thiệp HD", img:"images/Thiệp HD/HD 597 - TN 597.jpg", desc:""},
  {id:"HD 598 - TN 598", name:"Thiệp HD 598 - TN 598", tag:"Thiệp HD", img:"images/Thiệp HD/HD 598 - TN 598.jpg", desc:""},
  {id:"HD 599 - TN 599", name:"Thiệp HD 599 - TN 599", tag:"Thiệp HD", img:"images/Thiệp HD/HD 599 - TN 599.jpg", desc:""},
  {id:"HD 600 - TN 600", name:"Thiệp HD 600 - TN 600", tag:"Thiệp HD", img:"images/Thiệp HD/HD 600 - TN 600.jpg", desc:""},
  {id:"HD 601 - TN 601", name:"Thiệp HD 601 - TN 601", tag:"Thiệp HD", img:"images/Thiệp HD/HD 601 - TN 601.jpg", desc:""},
  {id:"HD 602 - TN 602", name:"Thiệp HD 602 - TN 602", tag:"Thiệp HD", img:"images/Thiệp HD/HD 602 - TN 602.jpg", desc:""},
  {id:"HD 603 - TN 603", name:"Thiệp HD 603 - TN 603", tag:"Thiệp HD", img:"images/Thiệp HD/HD 603 - TN 603.jpg", desc:""},
  {id:"HD 604 - TN 604", name:"Thiệp HD 604 - TN 604", tag:"Thiệp HD", img:"images/Thiệp HD/HD 604 - TN 604.jpg", desc:""},
  {id:"HD 605 - TN 605", name:"Thiệp HD 605 - TN 605", tag:"Thiệp HD", img:"images/Thiệp HD/HD 605 - TN 605.jpg", desc:""},
  {id:"HD 607 - TN 607", name:"Thiệp HD 607 - TN 607", tag:"Thiệp HD", img:"images/Thiệp HD/HD 607 - TN 607.jpg", desc:""},
  {id:"HD 608 - TN 608", name:"Thiệp HD 608 - TN 608", tag:"Thiệp HD", img:"images/Thiệp HD/HD 608 - TN 608.jpg", desc:""},
  {id:"HD 615 - TN 615", name:"Thiệp HD 615 - TN 615", tag:"Thiệp HD", img:"images/Thiệp HD/HD 615 - TN 615.jpg", desc:""},
  {id:"HD 708 - TN 708", name:"Thiệp HD 708 - TN 708", tag:"Thiệp HD", img:"images/Thiệp HD/HD 708 - TN 708.jpg", desc:""},
  {id:"HD 619 - TN 619", name:"Thiệp HD 619 - TN 619", tag:"Thiệp HD", img:"images/Thiệp HD/HD 619 - TN 619.jpg", desc:""},
  {id:"HD 625 - TN 625", name:"Thiệp HD 625 - TN 625", tag:"Thiệp HD", img:"images/Thiệp HD/HD 625 - TN 625.jpg", desc:""},
  {id:"HD 630", name:"Thiệp HD 630", tag:"Thiệp HD", img:"images/Thiệp HD/HD 630.jpg", desc:""},
  {id:"HD 701 - TN 701", name:"Thiệp HD 701 - TN 701", tag:"Thiệp HD", img:"images/Thiệp HD/HD 701 - TN 701.jpg", desc:""},
  {id:"HD 702 - TN 702", name:"Thiệp HD 702 - TN 702", tag:"Thiệp HD", img:"images/Thiệp HD/HD 702 - TN 702.jpg", desc:""},
  {id:"HD 703 - TN 703", name:"Thiệp HD 703 - TN 703", tag:"Thiệp HD", img:"images/Thiệp HD/HD 703 - TN 703.jpg", desc:""},
  {id:"HD 704 - TN 704", name:"Thiệp HD 704 - TN 704", tag:"Thiệp HD", img:"images/Thiệp HD/HD 704 - TN 704.jpg", desc:""},
  {id:"HD 705 - TN 705", name:"Thiệp HD 705 - TN 705", tag:"Thiệp HD", img:"images/Thiệp HD/HD 705 - TN 705.jpg", desc:""},
  {id:"HD 706 - TN 706", name:"Thiệp HD 706 - TN 706", tag:"Thiệp HD", img:"images/Thiệp HD/HD 706 - TN 706.jpg", desc:""},
  {id:"HD 707 - TN 707", name:"Thiệp HD 707 - TN 707", tag:"Thiệp HD", img:"images/Thiệp HD/HD 707 - TN 707.jpg", desc:""},
  {id:"HD 029", name:"Thiệp HD 029", tag:"Thiệp HD", img:"images/Thiệp HD/HD 029.jpg", desc:""},
  {id:"HD 001", name:"Thiệp HD 001", tag:"Thiệp HD", img:"images/Thiệp HD/HD 001.jpg", desc:""},
  {id:"HD 002", name:"Thiệp HD 002", tag:"Thiệp HD", img:"images/Thiệp HD/HD 002.jpg", desc:""},
  {id:"HD 003", name:"Thiệp HD 003", tag:"Thiệp HD", img:"images/Thiệp HD/HD 003.jpg", desc:""},
  {id:"HD 004", name:"Thiệp HD 004", tag:"Thiệp HD", img:"images/Thiệp HD/HD 004.jpg", desc:""},
  {id:"HD 005", name:"Thiệp HD 005", tag:"Thiệp HD", img:"images/Thiệp HD/HD 005.jpg", desc:""},
  {id:"HD 006", name:"Thiệp HD 006", tag:"Thiệp HD", img:"images/Thiệp HD/HD 006.jpg", desc:""},
  {id:"HD 007", name:"Thiệp HD 007", tag:"Thiệp HD", img:"images/Thiệp HD/HD 007.jpg", desc:""},
  {id:"HD 008", name:"Thiệp HD 008", tag:"Thiệp HD", img:"images/Thiệp HD/HD 008.jpg", desc:""},
  {id:"HD 009", name:"Thiệp HD 009", tag:"Thiệp HD", img:"images/Thiệp HD/HD 009.jpg", desc:""},
  {id:"HD 010", name:"Thiệp HD 010", tag:"Thiệp HD", img:"images/Thiệp HD/HD 010.jpg", desc:""},
  {id:"HD 011", name:"Thiệp HD 011", tag:"Thiệp HD", img:"images/Thiệp HD/HD 011.jpg", desc:""},
  {id:"HD 012", name:"Thiệp HD 012", tag:"Thiệp HD", img:"images/Thiệp HD/HD 012.jpg", desc:""},
  {id:"HD 013", name:"Thiệp HD 013", tag:"Thiệp HD", img:"images/Thiệp HD/HD 013.jpg", desc:""},
  {id:"HD 014", name:"Thiệp HD 014", tag:"Thiệp HD", img:"images/Thiệp HD/HD 014.jpg", desc:""},
  {id:"HD 015", name:"Thiệp HD 015", tag:"Thiệp HD", img:"images/Thiệp HD/HD 015.jpg", desc:""},
  {id:"HD 016", name:"Thiệp HD 016", tag:"Thiệp HD", img:"images/Thiệp HD/HD 016.jpg", desc:""},
  {id:"HD 017", name:"Thiệp HD 017", tag:"Thiệp HD", img:"images/Thiệp HD/HD 017.jpg", desc:""},
  {id:"HD 021", name:"Thiệp HD 021", tag:"Thiệp HD", img:"images/Thiệp HD/HD 021.jpg", desc:""},
  {id:"HD 800 - TN 800", name:"Thiệp HD 800 - TN 800", tag:"Thiệp HD", img:"images/Thiệp HD/HD 800 - TN 800.jpg", desc:""},
  {id:"HD 801 - TN 801", name:"Thiệp HD 801 - TN 801", tag:"Thiệp HD", img:"images/Thiệp HD/HD 801 - TN 801.jpg", desc:""},
  {id:"HD 802 - TN 802", name:"Thiệp HD 802 - TN 802", tag:"Thiệp HD", img:"images/Thiệp HD/HD 802 - TN 802.jpg", desc:""},
  {id:"HD 803 - TN 803", name:"Thiệp HD 803 - TN 803", tag:"Thiệp HD", img:"images/Thiệp HD/HD 803 - TN 803.jpg", desc:""},
  {id:"HD 804 - TN 804", name:"Thiệp HD 804 - TN 804", tag:"Thiệp HD", img:"images/Thiệp HD/HD 804 - TN 804.jpg", desc:""},
  {id:"HD 805 - TN 805", name:"Thiệp HD 805 - TN 805", tag:"Thiệp HD", img:"images/Thiệp HD/HD 805 - TN 805.jpg", desc:""},
  {id:"HD 806 - TN 806", name:"Thiệp HD 806 - TN 806", tag:"Thiệp HD", img:"images/Thiệp HD/HD 806 - TN 806.jpg", desc:""},
  {id:"HD 807 - TN 807", name:"Thiệp HD 807 - TN 807", tag:"Thiệp HD", img:"images/Thiệp HD/HD 807 - TN 807.jpg", desc:""},
  {id:"HD 808 - TN 808", name:"Thiệp HD 808 - TN 808", tag:"Thiệp HD", img:"images/Thiệp HD/HD 808 - TN 808.jpg", desc:""},
  {id:"HD 809 - TN 809", name:"Thiệp HD 809 - TN 809", tag:"Thiệp HD", img:"images/Thiệp HD/HD 809 - TN 809.jpg", desc:""},
  {id:"HD 810 - TN 810", name:"Thiệp HD 810 - TN 810", tag:"Thiệp HD", img:"images/Thiệp HD/HD 810 - TN 810.jpg", desc:""},
  {id:"HD 811 - TN 811", name:"Thiệp HD 811 - TN 811", tag:"Thiệp HD", img:"images/Thiệp HD/HD 811 - TN 811.jpg", desc:""},
  {id:"HD 812 - TN 812", name:"Thiệp HD 812 - TN 812", tag:"Thiệp HD", img:"images/Thiệp HD/HD 812 - TN 812.jpg", desc:""},
  {id:"HD 813 - TN 813", name:"Thiệp HD 813 - TN 813", tag:"Thiệp HD", img:"images/Thiệp HD/HD 813 - TN 813.jpg", desc:""},
  {id:"HD 814 - TN 814", name:"Thiệp HD 814 - TN 814", tag:"Thiệp HD", img:"images/Thiệp HD/HD 814 - TN 814.jpg", desc:""},
  {id:"HD 815 - TN 815", name:"Thiệp HD 815 - TN 815", tag:"Thiệp HD", img:"images/Thiệp HD/HD 815 - TN 815.jpg", desc:""},
  {id:"HD 816 - TN 816", name:"Thiệp HD 816 - TN 816", tag:"Thiệp HD", img:"images/Thiệp HD/HD 816 - TN 816.jpg", desc:""},
  {id:"HD 817 - TN 817", name:"Thiệp HD 817 - TN 817", tag:"Thiệp HD", img:"images/Thiệp HD/HD 817 - TN 817.jpg", desc:""},
  {id:"HD 818 - TN 818", name:"Thiệp HD 818 - TN 818", tag:"Thiệp HD", img:"images/Thiệp HD/HD 818 - TN 818.jpg", desc:""},
  {id:"HD 519 - TN 219", name:"Thiệp HD 519 - TN 219", tag:"Thiệp HD", img:"images/Thiệp HD/HD 519 - TN 219.jpg", desc:""},
  {id:"HD 518 - TN 218", name:"Thiệp HD 518 - TN 218", tag:"Thiệp HD", img:"images/Thiệp HD/HD 518 - TN 218.jpg", desc:""},
  {id:"HD 517 - TN 217", name:"Thiệp HD 517 - TN 217", tag:"Thiệp HD", img:"images/Thiệp HD/HD 517 - TN 217.jpg", desc:""},
  {id:"HD 516 - TN 216", name:"Thiệp HD 516 - TN 216", tag:"Thiệp HD", img:"images/Thiệp HD/HD 516 - TN 216.jpg", desc:""},
  {id:"HD 514 - TN 214", name:"Thiệp HD 514 - TN 214", tag:"Thiệp HD", img:"images/Thiệp HD/HD 514 - TN 214.jpg", desc:""},
  {id:"HD 513 - TN 213", name:"Thiệp HD 513 - TN 213", tag:"Thiệp HD", img:"images/Thiệp HD/HD 513 - TN 213.jpg", desc:""},
  {id:"TN 184", name:"Thiệp TN 184", tag:"Thiệp HD", img:"images/Thiệp HD/TN 184.jpg", desc:""},
  {id:"TN 183", name:"Thiệp TN 183", tag:"Thiệp HD", img:"images/Thiệp HD/TN 183.jpg", desc:""},
  {id:"TN 182", name:"Thiệp TN 182", tag:"Thiệp HD", img:"images/Thiệp HD/TN 182.jpg", desc:""},
  {id:"TN 181", name:"Thiệp TN 181", tag:"Thiệp HD", img:"images/Thiệp HD/TN 181.jpg", desc:""},
  {id:"TN 160", name:"Thiệp TN 160", tag:"Thiệp HD", img:"images/Thiệp HD/TN 160.jpg", desc:""},
  {id:"TN 159", name:"Thiệp TN 159", tag:"Thiệp HD", img:"images/Thiệp HD/TN 159.jpg", desc:""},
  {id:"TN 158", name:"Thiệp TN 158", tag:"Thiệp HD", img:"images/Thiệp HD/TN 158.jpg", desc:""},
  {id:"TN 157", name:"Thiệp TN 157", tag:"Thiệp HD", img:"images/Thiệp HD/TN 157.jpg", desc:""},
  {id:"TN 156", name:"Thiệp TN 156", tag:"Thiệp HD", img:"images/Thiệp HD/TN 156.jpg", desc:""},
  {id:"TN 155", name:"Thiệp TN 155", tag:"Thiệp HD", img:"images/Thiệp HD/TN 155.jpg", desc:""},
  {id:"TN 154", name:"Thiệp TN 154", tag:"Thiệp HD", img:"images/Thiệp HD/TN 154.jpg", desc:""},
  {id:"TN 153", name:"Thiệp TN 153", tag:"Thiệp HD", img:"images/Thiệp HD/TN 153.jpg", desc:""},
  {id:"TN 122", name:"Thiệp TN 122", tag:"Thiệp HD", img:"images/Thiệp HD/TN 122.jpg", desc:""},
  {id:"TN 123", name:"Thiệp TN 123", tag:"Thiệp HD", img:"images/Thiệp HD/TN 123.jpg", desc:""},
  {id:"TN 124", name:"Thiệp TN 124", tag:"Thiệp HD", img:"images/Thiệp HD/TN 124.jpg", desc:""},
  {id:"TN 125", name:"Thiệp TN 125", tag:"Thiệp HD", img:"images/Thiệp HD/TN 125.jpg", desc:""},
  {id:"TN 126", name:"Thiệp TN 126", tag:"Thiệp HD", img:"images/Thiệp HD/TN 126.jpg", desc:""},
  {id:"TN 127", name:"Thiệp TN 127", tag:"Thiệp HD", img:"images/Thiệp HD/TN 127.jpg", desc:""},
  {id:"TN 128", name:"Thiệp TN 128", tag:"Thiệp HD", img:"images/Thiệp HD/TN 128.jpg", desc:""},
  {id:"TN 129", name:"Thiệp TN 129", tag:"Thiệp HD", img:"images/Thiệp HD/TN 129.jpg", desc:""},
  {id:"TN 130", name:"Thiệp TN 130", tag:"Thiệp HD", img:"images/Thiệp HD/TN 130.jpg", desc:""},
  {id:"TN 131", name:"Thiệp TN 131", tag:"Thiệp HD", img:"images/Thiệp HD/TN 131.jpg", desc:""},
  {id:"TN 132", name:"Thiệp TN 132", tag:"Thiệp HD", img:"images/Thiệp HD/TN 132.jpg", desc:""},
  {id:"TN 133", name:"Thiệp TN 133", tag:"Thiệp HD", img:"images/Thiệp HD/TN 133.jpg", desc:""},
  {id:"TN 136", name:"Thiệp TN 136", tag:"Thiệp HD", img:"images/Thiệp HD/TN 136.jpg", desc:""},
  {id:"TN 138", name:"Thiệp TN 138", tag:"Thiệp HD", img:"images/Thiệp HD/TN 138.jpg", desc:""},
  {id:"TN 139", name:"Thiệp TN 139", tag:"Thiệp HD", img:"images/Thiệp HD/TN 139.jpg", desc:""},
  {id:"TN 140", name:"Thiệp TN 140", tag:"Thiệp HD", img:"images/Thiệp HD/TN 140.jpg", desc:""},
  {id:"TN 141", name:"Thiệp TN 141", tag:"Thiệp HD", img:"images/Thiệp HD/TN 141.jpg", desc:""},
  {id:"TN 142", name:"Thiệp TN 142", tag:"Thiệp HD", img:"images/Thiệp HD/TN 142.jpg", desc:""},
  {id:"TN 143", name:"Thiệp TN 143", tag:"Thiệp HD", img:"images/Thiệp HD/TN 143.jpg", desc:""},
  {id:"TN 144", name:"Thiệp TN 144", tag:"Thiệp HD", img:"images/Thiệp HD/TN 144.jpg", desc:""},
  {id:"TN 145", name:"Thiệp TN 145", tag:"Thiệp HD", img:"images/Thiệp HD/TN 145.jpg", desc:""},
  {id:"TN 146", name:"Thiệp TN 146", tag:"Thiệp HD", img:"images/Thiệp HD/TN 146.jpg", desc:""},
  {id:"TN 147", name:"Thiệp TN 147", tag:"Thiệp HD", img:"images/Thiệp HD/TN 147.jpg", desc:""},
  {id:"TN 148", name:"Thiệp TN 148", tag:"Thiệp HD", img:"images/Thiệp HD/TN 148.jpg", desc:""},
  {id:"TN 150", name:"Thiệp TN 150", tag:"Thiệp HD", img:"images/Thiệp HD/TN 150.jpg", desc:""},
  {id:"TN 103", name:"Thiệp TN 103", tag:"Thiệp HD", img:"images/Thiệp HD/TN 103.jpg", desc:""},
  {id:"TN 105", name:"Thiệp TN 105", tag:"Thiệp HD", img:"images/Thiệp HD/TN 105.jpg", desc:""},
  {id:"TN 106", name:"Thiệp TN 106", tag:"Thiệp HD", img:"images/Thiệp HD/TN 106.jpg", desc:""},
  {id:"TN 107", name:"Thiệp TN 107", tag:"Thiệp HD", img:"images/Thiệp HD/TN 107.jpg", desc:""},
  {id:"TN 108", name:"Thiệp TN 108", tag:"Thiệp HD", img:"images/Thiệp HD/TN 108.jpg", desc:""},
  {id:"TN 110", name:"Thiệp TN 110", tag:"Thiệp HD", img:"images/Thiệp HD/TN 110.jpg", desc:""},
  {id:"TN 111", name:"Thiệp TN 111", tag:"Thiệp HD", img:"images/Thiệp HD/TN 111.jpg", desc:""},
  {id:"TN 112", name:"Thiệp TN 112", tag:"Thiệp HD", img:"images/Thiệp HD/TN 112.jpg", desc:""},
  {id:"TN 113", name:"Thiệp TN 113", tag:"Thiệp HD", img:"images/Thiệp HD/TN 113.jpg", desc:""},
  {id:"TN 115", name:"Thiệp TN 115", tag:"Thiệp HD", img:"images/Thiệp HD/TN 115.jpg", desc:""},
  {id:"TN 116", name:"Thiệp TN 116", tag:"Thiệp HD", img:"images/Thiệp HD/TN 116.jpg", desc:""},
  {id:"TN 117", name:"Thiệp TN 117", tag:"Thiệp HD", img:"images/Thiệp HD/TN 117.jpg", desc:""},
  {id:"TN 118", name:"Thiệp TN 118", tag:"Thiệp HD", img:"images/Thiệp HD/TN 118.jpg", desc:""},
  {id:"TN 119", name:"Thiệp TN 119", tag:"Thiệp HD", img:"images/Thiệp HD/TN 119.jpg", desc:""},
  {id:"TN 102", name:"Thiệp TN 102", tag:"Thiệp HD", img:"images/Thiệp HD/TN 102.jpg", desc:""},
  {id:"TN 101", name:"Thiệp TN 101", tag:"Thiệp HD", img:"images/Thiệp HD/TN 101.jpg", desc:""},
  {id:"HD 455", name:"Thiệp HD 455", tag:"Thiệp HD", img:"images/Thiệp HD/HD 455.jpg", desc:""},
  {id:"HD 503", name:"Thiệp HD 503", tag:"Thiệp HD", img:"images/Thiệp HD/HD 503.jpg", desc:""},
  {id:"HD 512", name:"Thiệp HD 512", tag:"Thiệp HD", img:"images/Thiệp HD/HD 512.jpg", desc:""},
  {id:"HD 480", name:"Thiệp HD 480", tag:"Thiệp HD", img:"images/Thiệp HD/HD 480.jpg", desc:""},
  {id:"HD 433", name:"Thiệp HD 433", tag:"Thiệp HD", img:"images/Thiệp HD/HD 433.jpg", desc:""},
  {id:"HD 439", name:"Thiệp HD 439", tag:"Thiệp HD", img:"images/Thiệp HD/HD 439.jpg", desc:""},
  {id:"HD 441", name:"Thiệp HD 441", tag:"Thiệp HD", img:"images/Thiệp HD/HD 441.jpg", desc:""},
  {id:"HD 442", name:"Thiệp HD 442", tag:"Thiệp HD", img:"images/Thiệp HD/HD 442.jpg", desc:""},
  {id:"HD 444", name:"Thiệp HD 444", tag:"Thiệp HD", img:"images/Thiệp HD/HD 444.jpg", desc:""},
  {id:"HD 445", name:"Thiệp HD 445", tag:"Thiệp HD", img:"images/Thiệp HD/HD 445.jpg", desc:""},
  {id:"HD 447", name:"Thiệp HD 447", tag:"Thiệp HD", img:"images/Thiệp HD/HD 447.jpg", desc:""},
  {id:"HD 448", name:"Thiệp HD 448", tag:"Thiệp HD", img:"images/Thiệp HD/HD 448.jpg", desc:""},
  {id:"HD 450", name:"Thiệp HD 450", tag:"Thiệp HD", img:"images/Thiệp HD/HD 450.jpg", desc:""},
  {id:"HD 454", name:"Thiệp HD 454", tag:"Thiệp HD", img:"images/Thiệp HD/HD 454.jpg", desc:""},
  {id:"HD 456", name:"Thiệp HD 456", tag:"Thiệp HD", img:"images/Thiệp HD/HD 456.jpg", desc:""},
  {id:"HD 457", name:"Thiệp HD 457", tag:"Thiệp HD", img:"images/Thiệp HD/HD 457.jpg", desc:""},
  {id:"HD 458", name:"Thiệp HD 458", tag:"Thiệp HD", img:"images/Thiệp HD/HD 458.jpg", desc:""},
  {id:"HD 460", name:"Thiệp HD 460", tag:"Thiệp HD", img:"images/Thiệp HD/HD 460.jpg", desc:""},
  {id:"HD 478", name:"Thiệp HD 478", tag:"Thiệp HD", img:"images/Thiệp HD/HD 478.jpg", desc:""},
  {id:"HD 479", name:"Thiệp HD 479", tag:"Thiệp HD", img:"images/Thiệp HD/HD 479.jpg", desc:""},
  {id:"HD 430", name:"Thiệp HD 430", tag:"Thiệp HD", img:"images/Thiệp HD/HD 430.jpg", desc:""},
  {id:"HD 402", name:"Thiệp HD 402", tag:"Thiệp HD", img:"images/Thiệp HD/HD 402.jpg", desc:""},
  {id:"HD 403", name:"Thiệp HD 403", tag:"Thiệp HD", img:"images/Thiệp HD/HD 403.jpg", desc:""},
  {id:"HD 405", name:"Thiệp HD 405", tag:"Thiệp HD", img:"images/Thiệp HD/HD 405.jpg", desc:""},
  {id:"HD 406", name:"Thiệp HD 406", tag:"Thiệp HD", img:"images/Thiệp HD/HD 406.jpg", desc:""},
  {id:"HD 407", name:"Thiệp HD 407", tag:"Thiệp HD", img:"images/Thiệp HD/HD 407.jpg", desc:""},
  {id:"HD 408", name:"Thiệp HD 408", tag:"Thiệp HD", img:"images/Thiệp HD/HD 408.jpg", desc:""},
  {id:"HD 409", name:"Thiệp HD 409", tag:"Thiệp HD", img:"images/Thiệp HD/HD 409.jpg", desc:""},
  {id:"HD 412", name:"Thiệp HD 412", tag:"Thiệp HD", img:"images/Thiệp HD/HD 412.jpg", desc:""},
  {id:"HD 415", name:"Thiệp HD 415", tag:"Thiệp HD", img:"images/Thiệp HD/HD 415.jpg", desc:""},
  {id:"HD 416", name:"Thiệp HD 416", tag:"Thiệp HD", img:"images/Thiệp HD/HD 416.jpg", desc:""},
  {id:"HD 419", name:"Thiệp HD 419", tag:"Thiệp HD", img:"images/Thiệp HD/HD 419.jpg", desc:""},
  {id:"HD 426", name:"Thiệp HD 426", tag:"Thiệp HD", img:"images/Thiệp HD/HD 426.jpg", desc:""},
  {id:"HD 510", name:"Thiệp HD 510", tag:"Thiệp HD", img:"images/Thiệp HD/HD 510.jpg", desc:""},
  {id:"HD 507", name:"Thiệp HD 507", tag:"Thiệp HD", img:"images/Thiệp HD/HD 507.jpg", desc:""},
  {id:"HD 508", name:"Thiệp HD 508", tag:"Thiệp HD", img:"images/Thiệp HD/HD 508.jpg", desc:""},
  {id:"HD 482", name:"Thiệp HD 482", tag:"Thiệp HD", img:"images/Thiệp HD/HD 482.jpg", desc:""},
  {id:"HD 483", name:"Thiệp HD 483", tag:"Thiệp HD", img:"images/Thiệp HD/HD 483.jpg", desc:""},
  {id:"HD 484", name:"Thiệp HD 484", tag:"Thiệp HD", img:"images/Thiệp HD/HD 484.jpg", desc:""},
  {id:"HD 485", name:"Thiệp HD 485", tag:"Thiệp HD", img:"images/Thiệp HD/HD 485.jpg", desc:""},
  {id:"HD 486", name:"Thiệp HD 486", tag:"Thiệp HD", img:"images/Thiệp HD/HD 486.jpg", desc:""},
  {id:"HD 487", name:"Thiệp HD 487", tag:"Thiệp HD", img:"images/Thiệp HD/HD 487.jpg", desc:""},
  {id:"HD 488", name:"Thiệp HD 488", tag:"Thiệp HD", img:"images/Thiệp HD/HD 488.jpg", desc:""},
  {id:"HD 489", name:"Thiệp HD 489", tag:"Thiệp HD", img:"images/Thiệp HD/HD 489.jpg", desc:""},
  {id:"HD 491", name:"Thiệp HD 491", tag:"Thiệp HD", img:"images/Thiệp HD/HD 491.jpg", desc:""},
  {id:"HD 492", name:"Thiệp HD 492", tag:"Thiệp HD", img:"images/Thiệp HD/HD 492.jpg", desc:""},
  {id:"HD 493", name:"Thiệp HD 493", tag:"Thiệp HD", img:"images/Thiệp HD/HD 493.jpg", desc:""},
  {id:"HD 494", name:"Thiệp HD 494", tag:"Thiệp HD", img:"images/Thiệp HD/HD 494.jpg", desc:""},
  {id:"HD 495", name:"Thiệp HD 495", tag:"Thiệp HD", img:"images/Thiệp HD/HD 495.jpg", desc:""},
  {id:"HD 496", name:"Thiệp HD 496", tag:"Thiệp HD", img:"images/Thiệp HD/HD 496.jpg", desc:""},
  {id:"HD 497", name:"Thiệp HD 497", tag:"Thiệp HD", img:"images/Thiệp HD/HD 497.jpg", desc:""},
  {id:"HD 498", name:"Thiệp HD 498", tag:"Thiệp HD", img:"images/Thiệp HD/HD 498.jpg", desc:""},
  {id:"HD 499", name:"Thiệp HD 499", tag:"Thiệp HD", img:"images/Thiệp HD/HD 499.jpg", desc:""},
  {id:"HD 500", name:"Thiệp HD 500", tag:"Thiệp HD", img:"images/Thiệp HD/HD 500.jpg", desc:""},
  {id:"HD 501", name:"Thiệp HD 501", tag:"Thiệp HD", img:"images/Thiệp HD/HD 501.jpg", desc:""},
  {id:"HD 502", name:"Thiệp HD 502", tag:"Thiệp HD", img:"images/Thiệp HD/HD 502.jpg", desc:""},
  {id:"HD 504", name:"Thiệp HD 504", tag:"Thiệp HD", img:"images/Thiệp HD/HD 504.jpg", desc:""},
  {id:"HD 490", name:"Thiệp HD 490", tag:"Thiệp HD", img:"images/Thiệp HD/HD 490.jpg", desc:""},
  {id:"HD 506", name:"Thiệp HD 506", tag:"Thiệp HD", img:"images/Thiệp HD/HD 506.jpg", desc:""},
  {id:"HD 393", name:"Thiệp HD 393", tag:"Thiệp HD", img:"images/Thiệp HD/HD 393.jpg", desc:""},
  {id:"HD 394", name:"Thiệp HD 394", tag:"Thiệp HD", img:"images/Thiệp HD/HD 394.jpg", desc:""},
  {id:"HD 383", name:"Thiệp HD 383", tag:"Thiệp HD", img:"images/Thiệp HD/HD 383.jpg", desc:""},
  {id:"HD 384", name:"Thiệp HD 384", tag:"Thiệp HD", img:"images/Thiệp HD/HD 384.jpg", desc:""},
  {id:"HD 385", name:"Thiệp HD 385", tag:"Thiệp HD", img:"images/Thiệp HD/HD 385.jpg", desc:""},
  {id:"HD 386", name:"Thiệp HD 386", tag:"Thiệp HD", img:"images/Thiệp HD/HD 386.jpg", desc:""},
  {id:"HD 387", name:"Thiệp HD 387", tag:"Thiệp HD", img:"images/Thiệp HD/HD 387.jpg", desc:""},
  {id:"HD 389", name:"Thiệp HD 389", tag:"Thiệp HD", img:"images/Thiệp HD/HD 389.jpg", desc:""},
  {id:"HD 341", name:"Thiệp HD 341", tag:"Thiệp HD", img:"images/Thiệp HD/HD 341.jpg", desc:""},
  {id:"HD 390", name:"Thiệp HD 390", tag:"Thiệp HD", img:"images/Thiệp HD/HD 390.jpg", desc:""},
  {id:"HD 342", name:"Thiệp HD 342", tag:"Thiệp HD", img:"images/Thiệp HD/HD 342.jpg", desc:""},
  {id:"HD 344", name:"Thiệp HD 344", tag:"Thiệp HD", img:"images/Thiệp HD/HD 344.jpg", desc:""},
  {id:"HD mừng thọ 02", name:"Thiệp HD mừng thọ 02", tag:"Thiệp HD", img:"images/Thiệp HD/HD mừng thọ 02.jpg", desc:""},
  {id:"HD mừng thọ 01", name:"Thiệp HD mừng thọ 01", tag:"Thiệp HD", img:"images/Thiệp HD/HD mừng thọ 01.jpg", desc:""},
  {id:"HD 327", name:"Thiệp HD 327", tag:"Thiệp HD", img:"images/Thiệp HD/HD 327.jpg", desc:""},
  {id:"HD 328", name:"Thiệp HD 328", tag:"Thiệp HD", img:"images/Thiệp HD/HD 328.jpg", desc:""},
  {id:"HD 329", name:"Thiệp HD 329", tag:"Thiệp HD", img:"images/Thiệp HD/HD 329.jpg", desc:""},
  {id:"HD 326", name:"Thiệp HD 326", tag:"Thiệp HD", img:"images/Thiệp HD/HD 326.jpg", desc:""},
  {id:"HD cấp sắc 01", name:"Thiệp HD cấp sắc 01", tag:"Thiệp HD", img:"images/Thiệp HD/HD cấp sắc 01.jpg", desc:""},
  {id:"HD 324", name:"Thiệp HD 324", tag:"Thiệp HD", img:"images/Thiệp HD/HD 324.jpg", desc:""},
  {id:"HD 325", name:"Thiệp HD 325", tag:"Thiệp HD", img:"images/Thiệp HD/HD 325.jpg", desc:""},
];


/* ===== PHẦN DƯỚI NÀY KHÔNG CẦN SỬA ===== */
const money = n => Number(n).toLocaleString("vi-VN");
const papersOf = t => {
  const first = (SHOP.papers && SHOP.papers[0]) ? SHOP.papers[0].name : "Giấy thường";
  const P = t.papers || (t.tiers ? [{name:first, tiers:t.tiers}] : (SHOP.papers || [{name:"Giấy thường", tiers:SHOP.tiers}]));
  return P.map(p => ({name:p.name, tiers:p.tiers.slice().sort((a,b)=>a[0]-b[0])}));
};
const minQty = t => Math.min(...papersOf(t).map(p => p.tiers[0][0]));
const fromPrice = t => Math.min(...papersOf(t).flatMap(p => p.tiers.map(x => x[1])));
function priceFor(t,q,pi){        // trả null nếu thấp hơn số lượng tối thiểu của loại giấy đó
  const P=papersOf(t), p=P[pi||0]||P[0]; let r=null; p.tiers.forEach(x=>{ if(q>=x[0]) r=x[1] }); return r;
}
function tierRows(t,pi){          // dòng hiển thị bảng giá của loại giấy đang chọn
  const P=papersOf(t), a=(P[pi||0]||P[0]).tiers;
  return a.map((x,i)=>[ i<a.length-1 ? x[0]+" – "+(a[i+1][0]-1)+" thiệp" : "Từ "+x[0]+" thiệp trở lên", x[1] ]);
}
function setLogo(){
  const e=document.querySelector("#shop"); e.textContent="";
  e.style.display="flex"; e.style.alignItems="center"; e.style.gap="10px";
  if(SHOP.logo){
    const i=new Image(); i.src=SHOP.logo; i.alt=SHOP.name; i.style.height="38px"; i.style.display="block";
    i.onerror=()=>{ i.remove(); if(!SHOP.showName) e.textContent=SHOP.name; };
    e.appendChild(i);
    if(SHOP.showName){ const s=document.createElement("span"); s.textContent=SHOP.name; e.appendChild(s); }
  } else e.textContent=SHOP.name;
}

/* ===== sheet.js : đọc Google Sheet dùng chung cho index.html và mau.html (KHÔNG cần sửa) =====
   Cột trong Sheet (tiêu đề hàng 1, không phân biệt hoa thường):
     ma      mã mẫu (bắt buộc). Ghi 606 | "HD 520" | "520-540" | "B 237" | ALL (áp cho mọi mẫu). Để trống = dùng mã dòng trên
     mau     màu, nhiều màu cách nhau dấu phẩy
     nhom    nhóm/tab, nhiều nhóm cách nhau dấu phẩy
     mota    1 câu mô tả ngắn dưới giá
     chitiet văn bản chi tiết (xuống dòng bằng Alt+Enter hoặc dấu |, dòng bắt đầu "- " thành gạch đầu dòng)
     anh     ảnh chi tiết, cách nhau dấu phẩy (tên file trong images/chi-tiet/ hoặc đường dẫn đầy đủ)
     giay    tên loại giấy của dòng giá này (để trống = loại giấy đầu tiên trong data.js)
     gia     bảng giá "số lượng:giá", ví dụ 100:2000, 200:1800, 300:1700   — hoặc chữ "liên hệ" để web hiện Liên hệ
             (mỗi loại giấy 1 dòng; dòng cụ thể ưu tiên hơn dòng khoảng số, dòng khoảng số ưu tiên hơn ALL)
*/
const norm=s=>String(s==null?"":s).toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/đ/g,"d").replace(/[^a-z0-9]/g,"");

function partsOf(id){            // "HD 525 - TN 525" -> [{p:"hd",n:525},{p:"tn",n:525}]
  return String(id).split(/\s+-\s+/).map(x=>{
    const m=x.trim().toLowerCase().match(/^([a-z]*)\s*(\d+)$/);
    return m?{p:m[1],n:+m[2]}:null;
  }).filter(Boolean);
}
const isAllCode=c=>{const s=String(c).trim();return s==="*"||norm(s)==="all"||norm(s)==="tatca"};
function codeMatch(t,code){
  const s=String(code).trim().toLowerCase(); if(!s) return false;
  if(isAllCode(s)) return true;
  const P=partsOf(t.id); let m;
  if(norm(s)===norm(t.id)) return true;
  if((m=s.match(/^([a-z]*)\s*(\d+)\s*-\s*(\d+)$/)))
    return P.some(x=>(!m[1]||x.p===m[1])&&x.n>=+m[2]&&x.n<=+m[3]);
  if((m=s.match(/^([a-z]*)\s*(\d+)$/)))
    return P.some(x=>(!m[1]||x.p===m[1])&&x.n===+m[2]);
  return false;
}
const specOf=c=>isAllCode(c)?1:(/^[a-z]*\s*\d+\s*-\s*\d+$/i.test(String(c).trim())?2:3);   // ALL < khoảng số < mã cụ thể
function parseTiers(v){
  const out=[];
  String(v).split(/[,;|\n]/).forEach(x=>{
    const m=x.trim().match(/^(\d[\d.]*)\s*[:=]\s*(\d[\d.]*)/);
    if(m) out.push([+m[1].replace(/\./g,""),+m[2].replace(/\./g,"")]);
  });
  return out;
}
const priceLabel=t=>t._contact?"Liên hệ báo giá":"Chỉ từ "+money(fromPrice(t))+"đ / thiệp";
const inList=(t,list)=>(list||[]).some(c=>codeMatch(t,c));

function parseCSV(s){
  const rows=[];let r=[],c="",q=false;
  for(let i=0;i<s.length;i++){const ch=s[i];
    if(q){ if(ch==='"'){ if(s[i+1]==='"'){c+='"';i++} else q=false } else c+=ch }
    else if(ch==='"') q=true;
    else if(ch===","){r.push(c);c=""}
    else if(ch==="\n"){r.push(c);rows.push(r);r=[];c=""}
    else if(ch!=="\r") c+=ch;
  }
  if(c!==""||r.length){r.push(c);rows.push(r)}
  return rows;
}

const Sheet=(function(){
  const KEY="sheetcsv";
  let groups=[];
  const imgDir=()=>(SHOP.detailDir||"images/chi-tiet/").replace(/\/?$/,"/");
  const imgPath=s=>/^(https?:)?\/\//.test(s)||s.indexOf("/")>=0?s:imgDir()+s;

  function apply(text){
    const rows=parseCSV(String(text).replace(/^\uFEFF/,"")); if(!rows.length) return;
    // Nếu cả dòng bị dán vào 1 ô (các cột dính nhau bằng dấu Tab) thì tự tách ra
    const unq=x=>x.replace(/^\s*"([\s\S]*)"\s*$/,"$1").replace(/""/g,'"');
    rows.forEach((r,i)=>{ if(r[0]&&r[0].indexOf("\t")>=0) rows[i]=r[0].split("\t").map(unq).concat(r.slice(1)) });
    let col={ma:0,mau:1,nhom:2};
    const head=rows[0].map(norm);
    if(head[0]==="ma"){ col={}; head.forEach((h,i)=>{if(h&&!(h in col))col[h]=i}); rows.shift(); }
    const cell=(r,k)=>(k in col?String(r[col[k]]||""):"");

    const canon={}; const canonical=n=>{n=n.trim();const k=norm(n);return canon[k]||(canon[k]=n)};
    Object.keys(SHOP.colors||{}).forEach(canonical); (SHOP.tabs||[]).forEach(canonical);
    TEMPLATES.forEach(t=>{ if(!("_op" in t)) t._op=t.papers;           // nhớ bảng giá gốc trong data.js
      t._sheetColors=[];t._groups=[];t._detail=[];t._imgs=[];t._desc="";t._pLevel=0;t._pap=[];t._contact=false });
    const defPaper=(SHOP.papers&&SHOP.papers[0]&&SHOP.papers[0].name)||"Giấy thường";
    const split=v=>v.split(/[,;|]/).map(x=>x.trim()).filter(Boolean).map(canonical);
    const gset=new Set(); let gDetail=[], gImgs=[], gDesc="";

    let lastCode="";
    rows.forEach(r=>{
      let code=cell(r,"ma").trim();
      if(code) lastCode=code; else if(r.some(x=>String(x).trim())) code=lastCode;   // ô ma để trống = dùng mã của dòng trên
      if(!code) return;
      const cols=split(cell(r,"mau")), grs=split(cell(r,"nhom"));
      const lines=cell(r,"chitiet").split(/\r?\n|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);
      const imgs=cell(r,"anh").split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).map(imgPath);
      const desc=cell(r,"mota").trim();
      const gia=cell(r,"gia").trim(), giay=cell(r,"giay").trim()||defPaper, lvl=specOf(code);
      const contactRow=norm(gia).indexOf("lienhe")===0, tiers=contactRow?[]:parseTiers(gia);
      if(gia&&!contactRow&&!tiers.length) console.warn("Sheet: không đọc được giá ở mã",code,"→",gia);
      if(isAllCode(code)){ gDetail=gDetail.concat(lines); gImgs=gImgs.concat(imgs); gDesc=gDesc||desc; }
      let hit=0;
      TEMPLATES.forEach(t=>{ if(!codeMatch(t,code)) return; hit++;
        cols.forEach(c=>{if(!t._sheetColors.includes(c))t._sheetColors.push(c)});
        grs.forEach(g=>{if(!t._groups.includes(g))t._groups.push(g)});
        if(contactRow||tiers.length){
          if(lvl>t._pLevel){t._pLevel=lvl;t._pap=[];t._contact=false}
          if(lvl===t._pLevel){
            if(contactRow){t._contact=true;t._pap=[]}
            else{ t._contact=false; const i=t._pap.findIndex(p=>p.name===giay), p={name:giay,tiers}; i<0?t._pap.push(p):t._pap[i]=p }
          }
        }
        if(!isAllCode(code)){ t._detail=t._detail.concat(lines); t._imgs=t._imgs.concat(imgs); if(!t._desc) t._desc=desc; }
      });
      if(!hit) console.warn("Sheet: không có mẫu nào khớp mã",code);
      else grs.forEach(g=>gset.add(g));
    });
    TEMPLATES.forEach(t=>{ t.papers=t._pap.length?t._pap:t._op; t._detail=t._detail.concat(gDetail); t._imgs=t._imgs.concat(gImgs); if(!t._desc) t._desc=gDesc });
    groups=[...gset];
  }

  function load(cb){
    const url=SHOP.sheetUrl; if(!url) return;
    let cached=null;
    try{cached=localStorage.getItem(KEY); if(cached){apply(cached);cb(Sheet.groups)}}catch(e){}   // hiện nhanh bản lần trước
    fetch(url+(url.includes("?")?"&":"?")+"t="+Math.floor(Date.now()/60000))
      .then(r=>{if(!r.ok)throw 0;return r.text()})
      .then(t=>{ try{localStorage.setItem(KEY,t)}catch(e){} if(t!==cached){apply(t);cb(Sheet.groups)} })
      .catch(()=>console.warn("Không đọc được Google Sheet, dùng dữ liệu trong data.js"));
  }
  return {apply,load,get groups(){return groups}};
})();

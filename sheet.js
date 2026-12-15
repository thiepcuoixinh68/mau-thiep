/* ===== sheet.js : đọc Google Sheet dùng chung cho index.html và mau.html (KHÔNG cần sửa) =====
   Cột trong Sheet (tiêu đề hàng 1, không phân biệt hoa thường, cột nào không dùng thì bỏ trống):
     ma       mã mẫu: 606 | "HD 520" | "520-540" | "B 237" | tên nhóm (vd Thiệp Gấp 3) | ALL (mọi mẫu). Để trống = dùng mã dòng trên
     mau      màu, nhiều màu cách nhau dấu phẩy
     nhom     nhóm/tab, nhiều nhóm cách nhau dấu phẩy
     mota     1 câu mô tả ngắn dưới giá
     chitiet  văn bản chi tiết (xuống dòng bằng Alt+Enter hoặc dấu |, dòng bắt đầu "- " thành gạch đầu dòng)
     anh      ảnh chi tiết, cách nhau dấu phẩy (tên file trong images/chi-tiet/ hoặc đường dẫn đầy đủ)
     giay     tên loại giấy (chỉ dùng khi gia chỉ ghi mốc giá, không ghi tên giấy)
     gia      bảng giá. Ví dụ 1 ô:
                Giấy OFF: 100:2000, 200:1800, >1000:1400 | Giấy ánh kim: +200
              "số lượng:giá" = từ số lượng đó trở lên; ">1000:1400" = trên 1000; "Tên giấy: +200" = giá giấy gốc cộng thêm 200
              hoặc chữ "liên hệ" để web hiện Liên hệ báo giá
     donvi    đơn vị tính: thiệp (mặc định) hoặc bộ ...
     phukien  phụ kiện tính thêm: Đai: 700 | In bản đồ: 500 | Nơ: 500
     ghichu   ghi chú hiện dưới giá (nhiều dòng cách nhau dấu | hoặc Alt+Enter)
     uudai    ưu đãi hiện thành ô nhỏ: 🎁 Miễn phí thiết kế | 🚚 Ship toàn quốc 35k
   Thứ tự ưu tiên khi nhiều dòng cùng khớp 1 mẫu: mã riêng > khoảng số > tên nhóm > ALL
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
const inList=(t,list)=>(list||[]).some(c=>codeMatch(t,c));

/* mức ưu tiên của 1 dòng đối với 1 mẫu: 0 = không khớp */
const LV={all:1,group:2,range:3,exact:4};
const isRange=c=>/^[a-z]*\s*\d+\s*-\s*\d+$/i.test(String(c).trim());
function rowLevel(t,code){
  if(isAllCode(code)) return LV.all;
  if(codeMatch(t,code)) return isRange(code)?LV.range:LV.exact;
  const n=norm(code);
  if(n&&(t._groups||[]).concat(t.tag?[t.tag]:[]).some(g=>norm(g)===n)) return LV.group;
  return 0;
}

/* ===== đọc bảng giá ===== */
function parseTiers(v){
  const out=[];
  String(v).split(/[,;|\n]/).forEach(x=>{
    const m=x.trim().match(/^(>?)\s*(\d[\d.]*)\s*[:=]\s*(\d[\d.]*)/);
    if(m) out.push([+m[2].replace(/\./g,"")+(m[1]?1:0),+m[3].replace(/\./g,"")]);   // ">1000" = từ 1001
  });
  return out;
}
function parsePapers(v,def){            // "Giấy OFF: 100:2000, 200:1800 | Giấy ánh kim: +200" -> [{name,tiers,plus},...]
  const out=[], plusSegs=[];
  String(v).split(/\s*\|\s*|\r?\n/).forEach(seg=>{
    seg=seg.trim(); if(!seg) return;
    let m=seg.match(/^(.*?)\s*[:=]\s*\+\s*(\d[\d.]*)\s*(?:đ|d)?\s*$/i);
    if(m){ plusSegs.push({name:m[1].trim()||def,plus:+m[2].replace(/\./g,"")}); return; }
    let name=def, body=seg;
    const k=seg.search(/[:=]\s*(?:>\s*)?\d[\d.]*\s*[:=]\s*\d/);
    if(k>0){ name=seg.slice(0,k).trim()||def; body=seg.slice(k).replace(/^[:=]\s*/,""); }
    const tiers=parseTiers(body); if(tiers.length) out.push({name,tiers,plus:0});
  });
  plusSegs.forEach(ps=>{
    const base=out[0];
    if(!base){ console.warn("Sheet: giá cộng thêm cần có giấy gốc cùng ô →",ps.name); return; }
    out.push({name:ps.name,plus:ps.plus,tiers:base.tiers.map(x=>[x[0],x[1]+ps.plus])});
  });
  return out;
}
function parseAddons(v){                 // "Đai: 700 | Nơ: 500" -> [{name,price}]
  const out=[];
  String(v).split(/\s*\|\s*|\r?\n/).forEach(x=>{
    x=x.trim(); if(!x) return;
    const m=x.match(/^(.*?)\s*[:=]\s*\+?\s*(\d[\d.]*)/)||x.match(/^(.*?)\s*\+\s*(\d[\d.]*)/);
    if(m&&m[1].trim()) out.push({name:m[1].trim(),price:+m[2].replace(/\./g,"")});
  });
  return out;
}
function parsePerks(v){                  // "🎁 Miễn phí thiết kế | 🚚 Ship 35k" -> [{e,t}]
  return String(v).split(/\s*\|\s*|\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>{
    const m=x.match(/^(\p{Extended_Pictographic}[\p{Extended_Pictographic}\uFE0F\u200D]*)\s*(.*)$/u);
    return m?{e:m[1],t:m[2]}:{e:"✔️",t:x};
  });
}
function fixImg(img){                 // ảnh lỗi thì thử các đuôi khác (.jpeg .png .webp) rồi mới ẩn
  const ex=[".jpg",".jpeg",".png",".webp",".JPG",".JPEG",".PNG"], n=(+img.dataset.try||0)+1;
  if(n>=ex.length){ img.style.display="none"; return; }
  img.dataset.try=n;
  const base=(img.getAttribute("src")||"").replace(/\.[A-Za-z]+$/,"");
  img.src=base+ex[n];
  if(typeof gallery!=="undefined"&&img.dataset.i!=null) gallery[+img.dataset.i]=img.getAttribute("src");
}
const priceLabel=t=>t._contact?"Liên hệ báo giá":"Chỉ từ "+money(fromPrice(t))+"đ / "+(t._unit||"thiệp");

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
  const imgPath=s=>{
    if(!/\.(jpe?g|png|webp|gif|avif)$/i.test(s)) s+=".jpg";          // ghi tên không đuôi thì tự thêm .jpg
    return /^(https?:)?\/\//.test(s)||s.indexOf("/")>=0?s:imgDir()+s;
  };
  const setList=(t,key,lvl,items)=>{            // mức cao hơn thay thế; cùng mức thì gộp theo tên
    const L="_l"+key; if(lvl>(t[L]||0)){t[key]=[];t[L]=lvl}
    if(lvl===t[L]) items.forEach(it=>{const i=t[key].findIndex(x=>x.name===it.name); i<0?t[key].push(it):t[key][i]=it});
  };

  function apply(text){
    const rows=parseCSV(String(text).replace(/^\uFEFF/,"")); if(!rows.length) return;
    // Nếu cả dòng bị dán vào 1 ô (các cột dính nhau bằng dấu Tab) thì tự tách ra
    const unq=x=>x.replace(/^\s*"([\s\S]*)"\s*$/,"$1").replace(/""/g,'"');
    rows.forEach((r,i)=>{ if(r[0]&&r[0].indexOf("\t")>=0){
      const rest=r.slice(1);
      // nếu dòng còn bị tách thêm theo dấu phẩy (Dữ liệu → Tách văn bản) thì nối lại trước khi tách theo Tab
      const src=rest.some(x=>String(x).trim())?[r[0],...rest].join(",").replace(/[,\s]+$/,""):r[0];
      rows[i]=src.split("\t").map(unq);
    }});
    let col={ma:0,mau:1,nhom:2};
    const head=rows[0].map(norm);
    if(head[0]==="ma"){ col={}; head.forEach((h,i)=>{if(h&&!(h in col))col[h]=i}); rows.shift(); }
    const cell=(r,k)=>(k in col?String(r[col[k]]||""):"");

    const canon={}; const canonical=n=>{n=n.trim();const k=norm(n);return canon[k]||(canon[k]=n)};
    Object.keys(SHOP.colors||{}).forEach(canonical); (SHOP.tabs||[]).forEach(canonical);
    TEMPLATES.forEach(t=>{ if(!("_op" in t)) t._op=t.papers;           // nhớ bảng giá gốc trong data.js
      t._sheetColors=[];t._groups=[];t._detail=[];t._imgs=[];t._desc="";
      t._pLevel=0;t._pap=[];t._contact=false;
      t._unit="";t._lunit=0;t._addons=[];t._l_addons=0;t._notesRaw=[];t._perksRaw=[]; });
    const defPaper=(SHOP.papers&&SHOP.papers[0]&&SHOP.papers[0].name)||"Giấy thường";
    const split=v=>v.split(/[,;|]/).map(x=>x.trim()).filter(Boolean).map(canonical);
    const lines=v=>v.split(/\r?\n|\s*\|\s*/).map(x=>x.trim()).filter(Boolean);

    // danh sách dòng (ô ma trống = dùng mã dòng trên)
    let last=""; const R=[];
    rows.forEach(r=>{
      let code=cell(r,"ma").trim();
      if(code) last=code; else if(r.some(x=>String(x).trim())) code=last;
      if(code) R.push({r,code});
    });

    // lượt 1: nhóm (để dòng giá có thể ghi tên nhóm ở cột ma)
    const gset=new Set();
    R.forEach(({r,code})=>{
      const grs=split(cell(r,"nhom")); if(!grs.length) return;
      let hit=0;
      TEMPLATES.forEach(t=>{ if(isAllCode(code)||codeMatch(t,code)){hit++; grs.forEach(g=>{if(!t._groups.includes(g))t._groups.push(g)})} });
      if(hit) grs.forEach(g=>gset.add(g));
    });

    // lượt 2: màu, giá, chi tiết...
    let gDetail=[], gImgs=[], gDesc="";
    R.forEach(({r,code})=>{
      const cols=split(cell(r,"mau"));
      const dl=lines(cell(r,"chitiet"));
      const imgs=cell(r,"anh").split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).map(imgPath);
      const desc=cell(r,"mota").trim();
      const gia=cell(r,"gia").trim(), giay=cell(r,"giay").trim()||defPaper;
      const contactRow=norm(gia).indexOf("lienhe")===0, pap=contactRow?[]:parsePapers(gia,giay);
      if(gia&&!contactRow&&!pap.length) console.warn("Sheet: không đọc được giá ở mã",code,"→",gia);
      let unit=cell(r,"donvi").trim(); if(/[\d:]/.test(unit)) unit="";   // đơn vị là chữ (thiệp, bộ), không chứa số
      const addons=parseAddons(cell(r,"phukien"));
      const notes=lines(cell(r,"ghichu")), perks=parsePerks(cell(r,"uudai"));
      if(isAllCode(code)){ gDetail=gDetail.concat(dl); gImgs=gImgs.concat(imgs); gDesc=gDesc||desc; }
      let hit=0;
      TEMPLATES.forEach(t=>{
        const lvl=rowLevel(t,code); if(!lvl) return; hit++;
        cols.forEach(c=>{if(!t._sheetColors.includes(c))t._sheetColors.push(c)});
        if(contactRow||pap.length){
          if(lvl>t._pLevel){t._pLevel=lvl;t._pap=[];t._contact=false}
          if(lvl===t._pLevel){
            if(contactRow){t._contact=true;t._pap=[]}
            else{ t._contact=false; pap.forEach(p=>{const i=t._pap.findIndex(x=>x.name===p.name); i<0?t._pap.push(p):t._pap[i]=p}) }
          }
        }
        if(unit&&lvl>=t._lunit){t._unit=unit;t._lunit=lvl}
        if(addons.length) setList(t,"_addons",lvl,addons);
        if(notes.length) t._notesRaw.push({lvl,items:notes});
        if(perks.length) t._perksRaw.push({lvl,items:perks});
        if(!isAllCode(code)){ t._detail=t._detail.concat(dl); t._imgs=t._imgs.concat(imgs); if(!t._desc) t._desc=desc; }
      });
      if(!hit) console.warn("Sheet: không có mẫu nào khớp mã",code);
    });
    const byLvl=(a,b)=>a.lvl-b.lvl;
    TEMPLATES.forEach(t=>{
      t.papers=t._pap.length?t._pap:t._op;
      t._detail=t._detail.concat(gDetail); t._imgs=t._imgs.concat(gImgs); if(!t._desc) t._desc=gDesc;
      t._notes=t._notesRaw.slice().sort(byLvl).flatMap(x=>x.items);
      t._perks=t._perksRaw.slice().sort(byLvl).flatMap(x=>x.items);
    });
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

/* ===== GIAO DIỆN TRANG CHI TIẾT (mau.html gọi drawDetail) ===== */
(function(){
  const st=document.createElement("style");
  st.textContent=`
.notebox{background:#fffaf0;border:1px solid #f6e3b4;border-radius:12px;padding:10px 14px;margin:0 0 14px;font-size:14px;line-height:1.65;color:#7a5a12}
.notebox div+div{margin-top:2px}
.tierh{font-weight:700;font-size:14px;margin:0 0 6px}
.tier tr.cur td{background:var(--soft);font-weight:700}
.addons{margin:0 0 14px}.addons .lb{display:block;font-size:13px;color:var(--mut);margin-bottom:6px}
.ao{display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff}
.ao input{width:18px;height:18px;accent-color:var(--main);flex:none}
.ao span{flex:1}.ao b{color:var(--main);white-space:nowrap}
.perks{grid-template-columns:repeat(auto-fit,minmax(110px,1fr))}`;
  document.head.appendChild(st);
})();

function drawDetail(){
  const Q=s=>document.querySelector(s), E=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const app=Q("#app");
  if(!t){ app.innerHTML='<p>Không tìm thấy mẫu này.</p><a class="back" href="index.html">← Xem tất cả mẫu thiệp</a>'; return; }

  const keep={q:Q("#q")?Q("#q").value:null, p:Q("#pp")?Q("#pp").value:null,
              a:[...document.querySelectorAll(".ao input:checked")].map(x=>+x.dataset.i)};   // giữ lựa chọn của khách khi vẽ lại
  document.title=t.name+" · "+SHOP.name;
  const unit=t._unit||"thiệp";
  const P=(t.papers||papersOf(t)).map(p=>({name:p.name,plus:p.plus||0,tiers:p.tiers.slice().sort((a,b)=>a[0]-b[0])}));
  const A=t._addons||[];
  const detImgs=[...new Set([...(t.imgs||[]),...(t._imgs||[])])].filter(s=>s&&s!==t.img);
  gallery=[t.img,...detImgs];
  const others=TEMPLATES.filter(x=>x.id!==t.id);
  const rel=[...others.filter(x=>x.tag===t.tag),...others.filter(x=>x.tag!==t.tag)].slice(0,3);
  const detText=detailHTML(t);
  const notes=(t._notes||[]).length?`<div class="notebox">${t._notes.map(x=>`<div>${E(x)}</div>`).join("")}</div>`:"";
  const perks=(t._perks&&t._perks.length)?t._perks:(SHOP.perks||[]).map(p=>({e:p[0],t:p[1]}));
  const uuHtml=perks.length?`<div class="uus">${perks.map(p=>`<div>${p.e} ${E(p.t)}</div>`).join("")}</div>`:"";
  const hot=(t._groups||[]).some(g=>norm(g)==="maubanchay");
  const minQ=Math.min(...P.map(p=>p.tiers[0][0]));
  const pname=p=>p.name+(p.plus?` (+${money(p.plus)}đ)`:"");

  app.innerHTML=`
  <div class="crumb"><a href="index.html">Mẫu thiệp in</a> › ${t.name}</div>
  <div class="main">
    <div class="pic"><img src="${t.img}" alt="${t.name}" data-i="0"><span class="zoomhint">🔍 Bấm để phóng to</span></div>
    <div>
      ${t.tag?`<span class="tag">${t.tag}</span>`:""}
      <h1>${t.name}</h1>
      <div class="price">${priceLabel(t)}</div>
      ${hot?`<div class="hot">🔥 Mẫu bán chạy</div>`:""}
      <div class="desc">${E(t.desc||t._desc||SHOP.defaultDesc)}</div>
      ${notes}
      ${t._contact?`<div class="calc">Mẫu này chưa niêm yết giá. Bạn bấm <b>Đặt hàng</b>, <b>Chat Zalo</b> hoặc gọi shop để được báo giá nhanh theo số lượng nhé.</div>${uuHtml}`:`
      <div class="tierh">Bảng giá theo số lượng</div>
      <div id="tierbox"></div>
      <div class="pq">
        ${P.length>1?`<div><label for="pp">Loại giấy</label><select id="pp">${P.map((p,i)=>`<option value="${i}">${E(pname(p))}</option>`).join("")}</select></div>`:""}
        <div><label for="q">Số lượng (${E(unit)})</label><input id="q" type="number" min="1" value="${Math.max(SHOP.defaultQty||100,minQ)}"></div>
      </div>
      ${A.length?`<div class="addons"><span class="lb">Phụ kiện tùy chọn (tính thêm theo nhu cầu)</span>${A.map((a,i)=>`<label class="ao"><input type="checkbox" data-i="${i}"><span>${E(a.name)}</span><b>+${money(a.price)}đ</b></label>`).join("")}</div>`:""}
      ${uuHtml}
      <div id="calc" class="calc"></div>`}
      <div class="btns">
        <a class="call" href="tel:${SHOP.phone}">📞 Liên hệ tư vấn</a>
        <a class="zl" id="zl" target="_blank">💬 Chat Zalo</a>
        <a class="ord" id="ord" href="#">🛒 Đặt hàng</a>
      </div>
      ${fbId()?`<div class="fbline">Hoặc nhắn <a href="${fbMessenger()}" target="_blank" rel="noopener">fanpage Facebook (Messenger)</a> để được tư vấn</div>`:""}
    </div>
  </div>
  ${detText||detImgs.length?`<h2>Chi tiết mẫu</h2>${detText}`:""}
  ${detImgs.length?`<div class="det">${detImgs.map((s,i)=>`<img loading="lazy" src="${s}" alt="${E(t.name)} - ảnh ${i+2}" data-i="${i+1}" onerror="fixImg(this)">`).join("")}</div>`:""}
  <h2>Mẫu khác có thể bạn thích</h2>
  <div class="rel">${rel.map(r=>`<a class="card" href="mau.html?id=${encodeURIComponent(r.id)}"><div class="ib"><img loading="lazy" src="${r.img}" alt="${r.name}"></div><div class="b">${r.name}<div class="p">${priceLabel(r)}</div></div></a>`).join("")}</div>
  <a class="back" href="index.html">← Xem tất cả mẫu thiệp</a>`;

  const zl=Q("#zl");
  if(!ORDER.vc) ORDER.vc=setTimeout(()=>mpx("ViewContent",{content_ids:[t.id],content_name:t.name,content_type:"product",value:t._contact?0:fromPrice(t),currency:"VND"}),1500);   // chờ Sheet tải xong để lấy đúng giá
  zl.addEventListener("click",()=>mpx("Contact",{method:"zalo",content_ids:[t.id]}));
  const callB=document.querySelector(".btns .call"); if(callB) callB.addEventListener("click",()=>mpx("Contact",{method:"phone",content_ids:[t.id]}));
  const fbl=document.querySelector(".fbline a"); if(fbl) fbl.addEventListener("click",()=>mpx("Contact",{method:"messenger",content_ids:[t.id]}));
  Q("#ord").onclick=e=>{e.preventDefault();openOrder()};
  if(/[?&]debug/.test(location.search)) debugPanel();
  if(t._contact){
    ORDER.ctx={contact:true,unit};
    zl.href="https://zalo.me/"+SHOP.zalo+"?text="+encodeURIComponent("Xin chào, tôi quan tâm mẫu thiệp "+t.name+" (mã "+t.id+"), shop báo giá giúp tôi nhé.");
    return;
  }
  const q=Q("#q"), pp=Q("#pp"), calc=Q("#calc"), tb=Q("#tierbox");
  if(keep.q!==null) q.value=keep.q; if(keep.p!==null&&pp) pp.value=keep.p;
  document.querySelectorAll(".ao input").forEach(x=>{ if(keep.a.includes(+x.dataset.i)) x.checked=true; x.onchange=setZ });

  const fm=n=>money(n);
  function tierLabel(a,i){
    const s=a[i][0], nx=a[i+1];
    if(nx) return (nx[0]-1===s?fm(s):fm(s)+" – "+fm(nx[0]-1))+" "+unit;
    return ((s-1)%100===0&&s>100)?"Trên "+fm(s-1)+" "+unit:"Từ "+fm(s)+" "+unit+" trở lên";
  }
  function setZ(){
    const pa=P[pp?+pp.value:0]||P[0], n=Math.max(1,+q.value||1);
    let base=null, cur=-1; pa.tiers.forEach((x,i)=>{ if(n>=x[0]){base=x[1];cur=i} });
    tb.innerHTML=`<table class="tier">${pa.tiers.map((x,i)=>`<tr class="${i===cur?"cur":""}"><td>${tierLabel(pa.tiers,i)}</td><td><b>${fm(x[1])}đ</b> / ${E(unit)}</td></tr>`).join("")}</table>`;
    const sel=[...document.querySelectorAll(".ao input:checked")].map(x=>A[+x.dataset.i]);
    const addSum=sel.reduce((s,a)=>s+a.price,0);
    const multi=P.length>1, gn=multi?` (${pa.name})`:"";
    let msg;
    if(base===null){
      calc.innerHTML=`<span class="warn">Số lượng tối thiểu${multi?" của "+E(pa.name):""} là ${fm(pa.tiers[0][0])} ${E(unit)}.</span>`;
      msg=`Xin chào, tôi quan tâm mẫu thiệp ${t.name} (mã ${t.id})${gn}, muốn được tư vấn.`;
    }else{
      const unitAll=base+addSum;
      calc.innerHTML=(multi?`Loại giấy: <b>${E(pa.name)}</b><br>`:"")
        +`Đơn giá: <b>${fm(base)}đ</b> / ${E(unit)}<br>`
        +(sel.length?`Phụ kiện: ${sel.map(a=>E(a.name)+" +"+fm(a.price)+"đ").join(", ")}<br>Đơn giá gồm phụ kiện: <b>${fm(unitAll)}đ</b> / ${E(unit)}<br>`:"")
        +`Tạm tính: <b>${fm(unitAll*n)}đ</b> (${fm(n)} ${E(unit)})`;
      msg=`Xin chào, tôi quan tâm mẫu thiệp ${t.name} (mã ${t.id}), ${multi?"loại "+pa.name+", ":""}số lượng ${fm(n)} ${unit}`
        +(sel.length?`, phụ kiện: ${sel.map(a=>a.name).join(", ")}`:"")
        +`, đơn giá ${fm(unitAll)}đ, tạm tính ${fm(unitAll*n)}đ. Shop tư vấn giúp tôi nhé.`;
    }
    ORDER.ctx={contact:false,paper:pa.name,multi,n,unit,base,sel,unitAll:base===null?null:base+addSum,total:base===null?null:(base+addSum)*n};
    zl.href="https://zalo.me/"+SHOP.zalo+"?text="+encodeURIComponent(msg);
  }
  q.oninput=setZ; if(pp) pp.onchange=setZ; setZ();
}

/* ===== ĐẶT HÀNG + GỬI ĐƠN VỀ GOOGLE SHEET (Apps Script) ===== */
/* ===== META PIXEL (đo chuyển đổi Facebook): bật bằng pixelId trong data.js ===== */
(function(){
  const id=(typeof SHOP!=="undefined"&&SHOP.pixelId)?String(SHOP.pixelId).trim():"";
  if(!id) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init',id); fbq('track','PageView');
})();
const mpx=(ev,p,custom)=>{ try{ if(window.fbq) custom?fbq('trackCustom',ev,p||{}):fbq('track',ev,p||{}) }catch(e){} };

const ORDER={ctx:null,data:null,vc:0};
const escH=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const PROCESS={
  title:"Quy trình đặt thiệp của shop",
  steps:[
    ["Bước 1","Chọn mẫu, thống nhất đơn giá và điền thông tin."],
    ["Bước 2","Thiết kế. Thời gian thiết kế là trong ngày (không kể Chủ Nhật), sau 17h sẽ gửi demo vào ngày n+1. Shop gửi bản demo để bạn kiểm tra thông tin và xem có gì cần thay đổi hay không (chỉnh đến khi nào ưng mới chốt)."],
    ["Bước 3","Chốt file in và đơn giá. Cọc 50% giá trị đơn hàng và báo in."],
    ["Bước 4","Xuất in số lượng thiệp đầy đủ sau khi nhận được sự đồng ý từ khách hàng."]
  ],
  note:"In và vận chuyển: thời gian in 1–1,5 ngày. Vận chuyển 2–4 ngày tùy khu vực."
};
(function(){
  const st=document.createElement("style");
  st.textContent=`
.hot{font-size:13px;color:#c2410c;font-weight:600;margin:-2px 0 8px}
.uus{margin:0 0 12px;font-size:13px;color:var(--mut);line-height:1.75}
.btns a{min-width:130px}
.btns a.ord{background:var(--main);color:#fff}
.od{position:fixed;inset:0;background:rgba(20,10,14,.55);z-index:60;display:none;align-items:flex-end;justify-content:center}
.od.on{display:flex}
@media(min-width:700px){.od{align-items:center;padding:20px}}
.odbox{background:#fff;width:100%;max-width:520px;max-height:94vh;overflow:auto;border-radius:18px 18px 0 0;padding:20px 18px 24px;position:relative}
@media(min-width:700px){.odbox{border-radius:18px}}
.odx{position:absolute;right:10px;top:10px;border:0;background:var(--soft);width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}
.odbox h3{margin:0 40px 12px 0;font-size:20px}
.odsum{background:var(--soft);border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.7;margin-bottom:6px}
.odsum b{color:var(--main)}
.odf label{display:block;font-size:13px;color:var(--mut);margin:12px 0 4px}
.odf input,.odf textarea{width:100%;padding:11px;border:1px solid var(--line);border-radius:10px;font:inherit;background:#fff}
.odf textarea{min-height:64px;resize:vertical}
.odf .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.odb{display:block;width:100%;margin-top:12px;padding:14px;border-radius:12px;border:0;font:inherit;font-weight:700;cursor:pointer;text-align:center;text-decoration:none;box-sizing:border-box}
.odb.main{background:var(--main);color:#fff}
.odb.alt{background:#fff;color:var(--main);border:2px solid var(--main)}
.odb.zalo{background:#0068ff;color:#fff}
.odb:disabled{opacity:.6;cursor:wait}
.odmsg{color:#b45309;font-size:13.5px;margin-top:10px;min-height:18px}
.odproc{margin-top:18px;border-top:1px dashed var(--line);padding-top:12px;font-size:14px;line-height:1.65}
.odproc h4{margin:0 0 8px;font-size:15px}
.odproc p{margin:0 0 7px}
.odok{text-align:center;font-size:42px;line-height:1;margin-bottom:6px}
.odcode{display:inline-block;background:var(--soft);color:var(--main);font-weight:800;padding:4px 12px;border-radius:999px}
.odnote{font-size:13px;color:var(--mut);margin-top:8px;line-height:1.55}
.odf .odrad{display:flex;gap:18px;margin-top:2px}
.odf .odrad label{display:flex;align-items:center;gap:6px;margin:0;color:var(--txt);font-size:14px;cursor:pointer}
.odf .odrad input{width:auto}
.odb.fb{background:#1877f2;color:#fff}
.odb.pref{box-shadow:0 0 0 3px rgba(225,29,72,.25)}
.fbline{margin:10px 0 0;font-size:13.5px;color:var(--mut);text-align:center}
.fbline a{color:#1877f2;font-weight:600}
.odcopied{color:#15803d;font-size:13px;margin-top:6px;min-height:16px;text-align:center}`;
  document.head.appendChild(st);
})();

function orderCode(){
  const d=new Date(), p=n=>String(n).padStart(2,"0");
  return "DH"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+"-"+Math.floor(100+Math.random()*900);
}
function fbId(){                      // lấy tên/ID fanpage từ SHOP.fanpage (chấp nhận cả link đầy đủ)
  let f=String(SHOP.fanpage||"").trim(); if(!f) return "";
  const m=f.match(/[?&]id=(\d+)/); if(m) return m[1];
  return f.replace(/^https?:\/\/(www\.|m\.)?(facebook|fb)\.com\//i,"").replace(/^(https?:\/\/)?m\.me\//i,"").split(/[\/?#]/)[0];
}
const fbMessenger=()=>"https://m.me/"+fbId();
const zaloLink=txt=>"https://zalo.me/"+SHOP.zalo+"?text="+encodeURIComponent(txt);
const designLink=d=>(SHOP.designFormUrl||"https://thiepcuoixinh68.github.io/Thiep-cla-86/")+"?don="+encodeURIComponent(d.maDon)+"&mau="+encodeURIComponent(d.mauId);
function processHTML(){
  const P=SHOP.process||PROCESS;
  return `<div class="odproc"><h4>${escH(P.title)}</h4>${P.steps.map(x=>`<p><b>► ${escH(x[0])}:</b> ${escH(x[1])}</p>`).join("")}<p>${escH(P.note)}</p></div>`;
}
function orderSummaryText(d){
  return "Mã đơn "+d.maDon+". Mẫu: "+d.mauTen+" (mã "+d.mauId+")"
    +(d.loaiGiay?", "+d.loaiGiay:"")+", số lượng "+d.soLuong+" "+d.donVi
    +(d.phuKien?", phụ kiện: "+d.phuKien:"")
    +(d.tamTinh?", tạm tính "+Number(d.tamTinh).toLocaleString("vi-VN")+"đ":"");
}

function openOrder(){
  const c=ORDER.ctx; if(!c) return;
  if(!c.contact&&c.base===null){                       // chưa đủ số lượng tối thiểu
    const el=document.querySelector("#calc"); if(el) el.scrollIntoView({behavior:"smooth",block:"center"}); return;
  }
  const fm=money;
  const ic={content_ids:[t.id],content_name:t.name,content_type:"product",currency:"VND",value:c.contact?0:c.total}; if(!c.contact) ic.num_items=c.n;
  mpx("InitiateCheckout",ic);
  const sum=c.contact
    ? `<div><b>${escH(t.name)}</b> (mã ${escH(t.id)})</div><div>Mẫu này báo giá theo số lượng, shop sẽ báo giá ngay khi nhận đơn.</div>`
    : `<div><b>${escH(t.name)}</b> (mã ${escH(t.id)})</div>`
      +(c.multi?`<div>Loại giấy: ${escH(c.paper)}</div>`:"")
      +`<div>Số lượng: ${fm(c.n)} ${escH(c.unit)} × ${fm(c.unitAll)}đ</div>`
      +(c.sel.length?`<div>Phụ kiện: ${c.sel.map(a=>escH(a.name)).join(", ")}</div>`:"")
      +`<div>Tạm tính: <b>${fm(c.total)}đ</b></div>`;
  let box=document.getElementById("od"); if(box) box.remove();
  box=document.createElement("div"); box.id="od"; box.className="od";
  box.innerHTML=`<div class="odbox">
    <button class="odx" type="button" aria-label="Đóng">×</button>
    <div id="odv1">
      <h3>Đặt hàng</h3>
      <div class="odsum">${sum}</div>
      <div class="odf">
        ${c.contact?`<label for="od_sl">Số lượng dự kiến (${escH(c.unit)}) *</label><input id="od_sl" type="number" min="1" inputmode="numeric">`:""}
        <label for="od_ten">Họ và tên *</label><input id="od_ten" autocomplete="name">
        <label for="od_sdt">Số điện thoại / Zalo *</label><input id="od_sdt" type="tel" inputmode="tel" autocomplete="tel">
        <label for="od_dc">Địa chỉ nhận hàng *</label><textarea id="od_dc" autocomplete="street-address"></textarea>
        <label for="od_ngay">Ngày cưới (nếu đã có)</label><input id="od_ngay" type="date">
        <label for="od_gc">Ghi chú thêm</label><textarea id="od_gc"></textarea>
        ${fbId()?`<label>Bạn muốn nhận bản demo thiết kế qua</label><div class="odrad"><label><input type="radio" name="od_kenh" value="Zalo" checked> Zalo</label><label><input type="radio" name="od_kenh" value="Facebook Messenger"> Facebook (Messenger)</label></div>`:""}
        <input class="hp" id="od_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      </div>
      <div class="odmsg" id="odmsg"></div>
      <button class="odb main" id="od_send" type="button">${SHOP.orderUrl?"Gửi đơn đặt hàng":"Gửi đơn qua Zalo"}</button>
      <a class="odb alt" id="od_design" href="${escH(SHOP.designFormUrl||"https://thiepcuoixinh68.github.io/Thiep-cla-86/")}" target="_blank" rel="noopener">📝 Nhập thông tin thiết kế thiệp</a>
      <div class="odnote">Bạn có thể nhập thông tin cô dâu, chú rể ngay bây giờ hoặc sau khi gửi đơn đều được.</div>
    </div>
    <div id="odv2" style="display:none"></div>
  </div>`;
  document.body.appendChild(box);
  const close=()=>{box.remove();document.body.style.overflow=""};
  document.body.style.overflow="hidden"; box.classList.add("on");
  box.querySelector(".odx").onclick=close;
  box.addEventListener("click",e=>{ if(e.target===box) close() });
  document.getElementById("od_send").onclick=()=>sendOrder(close);
  document.getElementById("od_design").addEventListener("click",()=>mpx("DesignFormClick",{content_ids:[t.id],where:"form"},true));
}

function sendOrder(close){
  const G=id=>document.getElementById(id), c=ORDER.ctx;
  if(G("od_hp").value) return;                                       // bẫy chống spam
  const ten=G("od_ten").value.trim(), sdt=G("od_sdt").value.replace(/[\s.\-()]/g,""), dc=G("od_dc").value.trim();
  const sl=c.contact?parseInt(G("od_sl").value,10):c.n;
  let err="";
  if(c.contact&&!(sl>0)) err="Bạn nhập số lượng dự kiến nhé.";
  else if(!ten) err="Bạn nhập họ và tên nhé.";
  else if(!/^(\+?84|0)\d{9,10}$/.test(sdt)) err="Số điện thoại chưa đúng, bạn kiểm tra lại giúp mình nhé.";
  else if(dc.length<6) err="Bạn nhập địa chỉ nhận hàng nhé.";
  G("odmsg").textContent=err; if(err) return;
  const d=ORDER.data={
    maDon:orderCode(), mauId:t.id, mauTen:t.name, loaiGiay:c.contact?"":c.paper, soLuong:sl, donVi:c.unit,
    phuKien:c.contact?"":c.sel.map(a=>a.name+" (+"+a.price+"đ)").join(", "),
    donGia:c.contact?"":c.unitAll, tamTinh:c.contact?"":c.total,
    hoTen:ten, sdt, diaChi:dc, ngayCuoi:G("od_ngay").value, ghiChu:G("od_gc").value.trim(), trang:location.href
  };
  const kenhEl=document.querySelector('input[name="od_kenh"]:checked');
  d.kenh=kenhEl?kenhEl.value:"Zalo";
  if(kenhEl) d.ghiChu=(d.ghiChu?d.ghiChu+" | ":"")+"Nhận demo qua: "+d.kenh;
  mpx("Lead",{content_ids:[t.id],content_name:t.name,content_type:"product",value:c.contact?0:c.total,currency:"VND",order_id:d.maDon,channel:d.kenh});
  const done=(saved)=>showOrderDone(d,saved,close);
  if(!SHOP.orderUrl){ done(false); return; }
  const btn=G("od_send"); btn.disabled=true; btn.textContent="Đang gửi đơn...";
  const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),15000);
  fetch(SHOP.orderUrl,{method:"POST",mode:"no-cors",body:JSON.stringify(d),signal:ctl.signal})
    .then(()=>done(true)).catch(()=>done(false,true)).finally(()=>clearTimeout(to));
}

function showOrderDone(d,saved,close){
  const v1=document.getElementById("odv1"), v2=document.getElementById("odv2");
  const zmsg="Xin chào shop, mình vừa đặt thiệp. "+orderSummaryText(d)+". Họ tên: "+d.hoTen+", SĐT: "+d.sdt+". Shop gửi mình bản thiết kế demo trước khi in nhé.";
  v1.style.display="none"; v2.style.display="block";
  v2.innerHTML=`<div class="odok">${saved?"✅":"📨"}</div>
    <h3 style="text-align:center;margin:0 0 6px">${saved?"Shop đã nhận đơn của bạn!":"Gần xong rồi, bạn gửi đơn qua Zalo nhé"}</h3>
    <div style="text-align:center">Mã đơn: <span class="odcode">${escH(d.maDon)}</span></div>
    ${saved?"":`<div class="odnote" style="text-align:center">${"Đơn chưa được lưu tự động, bạn bấm nút Zalo bên dưới để gửi thông tin cho shop."}</div>`}
    <div class="odsum" style="margin-top:14px">${escH(orderSummaryText(d))}</div>
    <a class="odb alt" href="${escH(designLink(d))}" target="_blank" rel="noopener">📝 Nhập thông tin thiết kế thiệp</a>
    ${fbId()?`<div class="odnote" style="margin-top:14px"><b>Chọn 1 trong 2 cách để nhận thiệp demo trước khi in:</b></div>`:""}
    <a class="odb zalo ${d.kenh==="Zalo"||!fbId()?"pref":""}" href="${escH(zaloLink(zmsg))}" target="_blank" rel="noopener">💬 Kết nối Zalo để nhận thiệp demo trước khi in</a>
    ${fbId()?`<a class="odb fb ${d.kenh!=="Zalo"?"pref":""}" id="od_fb" href="${escH(fbMessenger())}" target="_blank" rel="noopener">📘 Nhắn Facebook (Messenger) để nhận thiệp demo</a><div class="odcopied" id="od_cp"></div>`:""}
    <div class="odnote">Sau khi bạn nhập thông tin thiết kế, shop sẽ thiết kế và gửi bản demo qua Zalo để bạn kiểm tra, chỉnh sửa đến khi ưng ý mới in.</div>
    ${processHTML()}
    <button class="odb alt" id="od_close" type="button">Đóng</button>`;
  const fb=document.getElementById("od_fb");
  if(fb) fb.addEventListener("click",()=>{                      // Facebook không tự điền tin nhắn nên sao chép sẵn để khách dán
    try{ navigator.clipboard.writeText(zmsg).then(()=>{ const c=document.getElementById("od_cp"); if(c) c.textContent="Đã sao chép thông tin đơn, bạn dán vào khung chat Messenger rồi gửi nhé."; }).catch(()=>{}); }catch(e){}
  });
  v2.querySelectorAll("a.odb.zalo").forEach(a=>a.addEventListener("click",()=>mpx("Contact",{method:"zalo",order_id:d.maDon})));
  if(fb) fb.addEventListener("click",()=>mpx("Contact",{method:"messenger",order_id:d.maDon}));
  v2.querySelectorAll("a.odb.alt[target]").forEach(a=>a.addEventListener("click",()=>mpx("DesignFormClick",{order_id:d.maDon,where:"done"},true)));
  document.getElementById("od_close").onclick=close;
  document.querySelector(".odbox").scrollTop=0;
}

/* ===== CHẾ ĐỘ KIỂM TRA: thêm ?debug sau địa chỉ trang chi tiết ===== */
function debugPanel(){
  const dir=(SHOP.detailDir||"images/chi-tiet/").replace(/\/?$/,"/");
  const d=document.createElement("div");
  d.style.cssText="margin:24px 0;padding:12px;border:1px dashed #999;border-radius:10px;font:13px/1.7 monospace;word-break:break-all;background:#fafafa";
  const imgs=t._imgs||[];
  d.innerHTML="<b>KIỂM TRA</b><br>Link Sheet: "+(SHOP.sheetUrl?"đã khai báo":"CHƯA có sheetUrl trong data.js")
    +"<br>Nhóm của mẫu: "+escH((t._groups||[]).join(", ")||"(chưa có)")
    +"<br>Loại giấy đọc được: "+escH((t.papers||[]).map(p=>p.name).join(" | ")||"(lấy từ data.js)")
    +"<br>Thư mục ảnh chi tiết: "+escH(dir)
    +"<br>Ảnh trong cột anh: "+(imgs.length?imgs.length+" ảnh":"KHÔNG CÓ (cột anh của mẫu này trống, hoặc mã ở cột ma chưa khớp)")
    +'<div id="dbgimg"></div>';
  document.querySelector("#app").appendChild(d);
  const exts=["jpg","jpeg","png","webp","JPG","JPEG","PNG"];
  imgs.forEach(p=>{
    const base=p.replace(/\.[A-Za-z]+$/,""), row=document.createElement("div"); row.textContent="… "+base;
    d.querySelector("#dbgimg").appendChild(row);
    (function tryN(i){
      if(i>=exts.length){ row.textContent="✘ KHÔNG thấy file: "+base+" (đã thử .jpg .jpeg .png .webp)"; return; }
      const im=new Image(); im.onload=()=>{row.textContent="✔ thấy file: "+base+"."+exts[i]}; im.onerror=()=>tryN(i+1); im.src=base+"."+exts[i];
    })(0);
  });
}

/* ===== NÚT CHAT NỔI Ở GÓC DƯỚI BÊN PHẢI (Zalo + Messenger + lên đầu trang) ===== */
(function(){
  function init(){
    if(typeof SHOP==="undefined"||document.getElementById("fab")) return;
    const hasZ=!!SHOP.zalo, hasF=!!fbId();
    if(!hasZ&&!hasF) return;
    const st=document.createElement("style");
    st.textContent=`
.fab{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:12px;z-index:40}
.fab.off,.fab-open.off{display:none}
.fab-b{width:54px;height:54px;border-radius:50%;border:0;color:#fff;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;text-decoration:none;font:800 14px system-ui,Arial,sans-serif;padding:0;position:relative}
.fab-zl{background:#0068ff}
.fab-ms{background:linear-gradient(135deg,#00c6ff,#0068ff 45%,#a334fa 75%,#ff5c87)}
.fab-zl::after,.fab-ms::after{content:"";position:absolute;inset:0;border-radius:50%;animation:fabp 2.4s ease-out infinite;pointer-events:none}
.fab-zl::after{box-shadow:0 0 0 0 rgba(0,104,255,.5)}
.fab-ms::after{box-shadow:0 0 0 0 rgba(163,52,250,.45);animation-delay:1.2s}
@keyframes fabp{0%{box-shadow:0 0 0 0 currentColor;opacity:.55}100%{box-shadow:0 0 0 16px rgba(0,0,0,0);opacity:0}}
.fab-zl::after{color:rgba(0,104,255,.6)}.fab-ms::after{color:rgba(163,52,250,.55)}
@media(prefers-reduced-motion:reduce){.fab-zl::after,.fab-ms::after{animation:none}}
.fab-up{background:#fff;color:#2a2023;border:1px solid #e5d9dc;width:44px;height:44px;display:none;font-size:20px}
.fab-up.show{display:grid}
.fab-x{position:absolute;top:-12px;right:-6px;width:24px;height:24px;border-radius:50%;background:#555;color:#fff;border:2px solid #fff;font-size:14px;line-height:1;cursor:pointer;z-index:2;padding:0}
.fab-open{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));background:#e11d48;z-index:40}`;
    document.head.appendChild(st);
    const msg=(typeof t!=="undefined"&&t&&t.name)?"Xin chào, mình quan tâm mẫu thiệp "+t.name+" (mã "+t.id+"), shop tư vấn giúp mình nhé.":"Xin chào shop, mình muốn được tư vấn mẫu thiệp cưới.";
    const msIcon='<svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2C6.48 2 2 6.18 2 11.34c0 2.94 1.45 5.56 3.72 7.27V22l3.4-1.87c.88.24 1.8.37 2.88.37 5.52 0 10-4.18 10-9.34S17.52 2 12 2zm1.04 12.55-2.55-2.72-4.98 2.72 5.48-5.82 2.61 2.72 4.92-2.72-5.48 5.82z"/></svg>';
    const box=document.createElement("div"); box.id="fab"; box.className="fab";
    box.innerHTML='<button class="fab-x" type="button" aria-label="Thu gọn">×</button>'
      +(hasZ?'<a class="fab-b fab-zl" href="'+"https://zalo.me/"+encodeURIComponent(SHOP.zalo)+"?text="+encodeURIComponent(msg)+'" target="_blank" rel="noopener" aria-label="Chat Zalo" title="Chat Zalo">Zalo</a>':"")
      +(hasF?'<a class="fab-b fab-ms" href="'+fbMessenger()+'" target="_blank" rel="noopener" aria-label="Nhắn Messenger" title="Nhắn Messenger">'+msIcon+'</a>':"")
      +'<button class="fab-b fab-up" type="button" aria-label="Lên đầu trang" title="Lên đầu trang">↑</button>';
    const open=document.createElement("button"); open.className="fab-b fab-open off"; open.type="button"; open.setAttribute("aria-label","Mở liên hệ nhanh"); open.innerHTML="💬";
    document.body.appendChild(box); document.body.appendChild(open);
    const set=c=>{ box.classList.toggle("off",c); open.classList.toggle("off",!c); try{sessionStorage.setItem("fabc",c?"1":"")}catch(e){} };
    try{ if(sessionStorage.getItem("fabc")) set(true) }catch(e){}
    box.querySelector(".fab-x").onclick=()=>set(true);
    open.onclick=()=>set(false);
    box.querySelectorAll(".fab-zl").forEach(a=>a.addEventListener("click",()=>mpx("Contact",{method:"zalo",where:"float"})));
    box.querySelectorAll(".fab-ms").forEach(a=>a.addEventListener("click",()=>mpx("Contact",{method:"messenger",where:"float"})));
    const up=box.querySelector(".fab-up");
    up.onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
    const sc=()=>up.classList.toggle("show",window.scrollY>400);
    addEventListener("scroll",sc,{passive:true}); sc();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();

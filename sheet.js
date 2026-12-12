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
    rows.forEach((r,i)=>{ if(r[0]&&r[0].indexOf("\t")>=0) rows[i]=r[0].split("\t").map(unq).concat(r.slice(1)) });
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
      const unit=cell(r,"donvi").trim();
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
      <div class="desc">${E(t.desc||t._desc||SHOP.defaultDesc)}</div>
      ${notes}
      ${t._contact?`<div class="calc">Mẫu này chưa niêm yết giá. Bạn bấm <b>Chat Zalo</b> hoặc gọi shop để được báo giá nhanh theo số lượng nhé.</div>`:`
      <div class="tierh">Bảng giá theo số lượng</div>
      <div id="tierbox"></div>
      <div class="pq">
        ${P.length>1?`<div><label for="pp">Loại giấy</label><select id="pp">${P.map((p,i)=>`<option value="${i}">${E(pname(p))}</option>`).join("")}</select></div>`:""}
        <div><label for="q">Số lượng (${E(unit)})</label><input id="q" type="number" min="1" value="${Math.max(SHOP.defaultQty||100,minQ)}"></div>
      </div>
      ${A.length?`<div class="addons"><span class="lb">Phụ kiện tùy chọn (tính thêm theo nhu cầu)</span>${A.map((a,i)=>`<label class="ao"><input type="checkbox" data-i="${i}"><span>${E(a.name)}</span><b>+${money(a.price)}đ</b></label>`).join("")}</div>`:""}
      <div id="calc" class="calc"></div>`}
      <div class="btns">
        <a class="call" href="tel:${SHOP.phone}">📞 Liên hệ tư vấn</a>
        <a class="zl" id="zl" target="_blank">💬 Chat Zalo</a>
      </div>
      <div class="perks">${perks.map(p=>`<div class="perk"><b>${p.e}</b>${E(p.t)}</div>`).join("")}</div>
    </div>
  </div>
  ${detText||detImgs.length?`<h2>Chi tiết mẫu</h2>${detText}`:""}
  ${detImgs.length?`<div class="det">${detImgs.map((s,i)=>`<img loading="lazy" src="${s}" alt="${E(t.name)} - ảnh ${i+2}" data-i="${i+1}" onerror="fixImg(this)">`).join("")}</div>`:""}
  <h2>Mẫu khác có thể bạn thích</h2>
  <div class="rel">${rel.map(r=>`<a class="card" href="mau.html?id=${encodeURIComponent(r.id)}"><div class="ib"><img loading="lazy" src="${r.img}" alt="${r.name}"></div><div class="b">${r.name}<div class="p">${priceLabel(r)}</div></div></a>`).join("")}</div>
  <a class="back" href="index.html">← Xem tất cả mẫu thiệp</a>`;

  const zl=Q("#zl");
  if(t._contact){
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
    zl.href="https://zalo.me/"+SHOP.zalo+"?text="+encodeURIComponent(msg);
  }
  q.oninput=setZ; if(pp) pp.onchange=setZ; setZ();
}

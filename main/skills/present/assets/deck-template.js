/* ============================================================
 * 근거집약 기획서·제안서 덱 — 재사용 디자인 시스템 (pptxgenjs)
 * present 스킬 §3(양식) · §4b(하네스)의 실물 템플릿 · K-water v17 계보(2026-07-20)
 *
 * 쓰는 법:
 *   1) 이 파일을 프로젝트로 복사(deck.js) → 이미지·아이콘은 ./img/ 에 둔다.
 *   2) foot() 의 팀/제목·표지 값을 프로젝트 값으로 교체.
 *   3) 아래 예시 슬라이드 패턴을 복제해 내용을 채운다(§4b: 팩트만·전량·생략 금지).
 *   4) 빌드→렌더→육안 QA 루프(품질의 열쇠 · 이거 생략 = 미완료):
 *        node deck.js
 *        soffice --headless --convert-to pdf deck.pptx        # LibreOffice
 *        pdftoppm -jpeg -r 96 deck.pdf pg                     # → 컨택트시트로 육안 검수
 *      파일 검증은 anthropic-skills:pptx 의 validate.py.
 *
 * 왜 AI티가 안 나나(디자인 원칙): 흰 배경 통일 · 폰트 역할당 1개 · 반복요소(head/foot)
 *   위치 1px 고정 · 색은 정보로만(지배 TEAL/NAVY + 액센트 AMBER, generic 파랑 금지)
 *   · 제목=완결된 주장 문장 · 여백은 채우지 않는다 · 차트/다이어그램은 이미지로 임베드
 *   (pptxgenjs 네이티브 차트는 PowerPoint서 안 뜨는 함정).
 * ============================================================ */
const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";                 // 13.33 × 7.5 in
const IMG = __dirname + "/img/";

// ── 디자인 토큰 (이 팔레트가 전문가급 룩의 핵심) ──
const NAVY="16324B", INK="1E2A36", BODY="46525C", MUTE="8A949C",   // 잉크 계열(제목/본문/보조)
      TEAL="127C86", TEALD="0D5A62", TEALSOFT="EAF2F3",            // 지배색(브랜드)
      AMBER="B5730C", AMBERSOFT="F7EFDF",                          // 강조/경고 액센트
      ALGAE="1F9D6B", ALGAESOFT="E7F3EC",                          // 보조(도메인 색)
      BG="FFFFFF", PANEL="F5F7F9", PANEL2="EDF1F4", LINE="E4E9ED"; // 배경/면/선
const F="Calibri", M="Courier New";       // 본문 1개 · 코드/수식 1개 (역할당 폰트 1개)

// ── 헬퍼 (컴포넌트를 코드가 보장 → 정렬·간격·색 일관성) ──
function bg(s,c){ s.background={color:c}; }
function foot(s,n){ s.addText("팀명  ·  덱 제목",{x:0.6,y:7.08,w:8,h:0.3,fontFace:F,fontSize:8.5,color:MUTE,margin:0,valign:"middle"});
  s.addText(String(n).padStart(2,"0"),{x:12.15,y:7.08,w:0.55,h:0.3,fontFace:F,fontSize:8.5,color:MUTE,align:"right",margin:0,valign:"middle"}); }
function head(s,kick,title,ts=25){ bg(s,BG);   // kicker(섹션 라벨) + 주장형 제목
  s.addText(kick,{x:0.62,y:0.48,w:11,h:0.26,fontFace:F,fontSize:11,bold:true,color:TEAL,charSpacing:3,margin:0});
  s.addText(title,{x:0.6,y:0.78,w:12.1,h:0.9,fontFace:F,fontSize:ts,bold:true,color:NAVY,margin:0,lineSpacingMultiple:1.02}); }
function card(s,x,y,w,h,fill=PANEL){ s.addShape(p.ShapeType.roundRect,{x,y,w,h,fill:{color:fill},line:{color:LINE,width:1},rectRadius:0.05}); }
function pic(s,file,x,y,w,h,cap){ s.addImage({path:IMG+file,x,y,w,h});          // 이미지 + 테두리 + 캡션(연도 표기)
  s.addShape(p.ShapeType.roundRect,{x,y,w,h,fill:{type:"none"},line:{color:LINE,width:1},rectRadius:0.03});
  if(cap) s.addText(cap,{x,y:y+h+0.06,w,h:0.3,fontFace:F,fontSize:9.5,color:MUTE,align:"center",margin:0}); }
function num(s,x,y,t,d=0.4,c=NAVY,tc="FFFFFF"){ s.addShape(p.ShapeType.roundRect,{x,y,w:d,h:d,fill:{color:c},rectRadius:0.05});
  s.addText(t,{x,y,w:d,h:d,fontFace:F,fontSize:13,bold:true,color:tc,align:"center",valign:"middle",margin:0}); }
function hair(s,x,y,w,c=LINE){ s.addShape(p.ShapeType.line,{x,y,w,h:0,line:{color:c,width:0.75}}); }
// 아이콘: react-icons → react-dom/server → sharp 로 ic_<name>_<color>.png 를 ./img/ 에 미리 굽는다.
function icoC(s,file,x,y,d,c=TEAL){ s.addShape(p.ShapeType.ellipse,{x,y,w:d,h:d,fill:{color:c}});   // 색 원 + 흰 글리프
  const pad=d*0.27; s.addImage({path:IMG+"ic_"+file+"_white.png",x:x+pad,y:y+pad,w:d-2*pad,h:d-2*pad}); }
function ico(s,file,x,y,d,col="teal"){ s.addImage({path:IMG+"ic_"+file+"_"+col+".png",x,y,w:d,h:d}); }
let N=0; const S=()=>{N++;return p.addSlide();};

// ── 예시 슬라이드 패턴 (복제해서 내용만 교체) ──

/* [표지] 좌측 액센트 바 + 주장형 제목 (사진은 표지에 얹지 말고 심각성 페이지로 — hero면 §3-L) */
{ const s=p.addSlide(); bg(s,BG);
  s.addShape(p.ShapeType.rect,{x:0,y:0,w:0.28,h:7.5,fill:{color:NAVY}});
  s.addShape(p.ShapeType.rect,{x:0.28,y:0,w:0.07,h:7.5,fill:{color:TEAL}});
  s.addText("공모/주최 · 발주기관",{x:1.1,y:1.75,w:11,h:0.35,fontFace:F,fontSize:13,bold:true,color:TEAL,charSpacing:1,margin:0});
  s.addText("한 줄로 읽히는 프로젝트 제목",{x:1.07,y:2.45,w:11,h:1.35,fontFace:F,fontSize:60,bold:true,color:NAVY,margin:0});
  s.addText("부제 = 목적을 쉬운 말로 (전문용어 최소)",{x:1.1,y:3.98,w:11,h:0.5,fontFace:F,fontSize:18,color:BODY,margin:0});
  hair(s,1.12,5.2,7.5,LINE);
  s.addText([{text:"팀명       ",options:{bold:true,color:INK}},{text:"구성원",options:{color:BODY}}],{x:1.12,y:5.45,w:11,h:0.35,fontFace:F,fontSize:15,margin:0});
  s.addText("대상 · 범위 · 데이터 출처(연도)",{x:1.12,y:5.95,w:11,h:0.35,fontFace:F,fontSize:11.5,color:MUTE,margin:0}); }

/* [카드 그리드] 개념 N개 (아이콘 icoC, 없으면 num 뱃지) · 제목=주장 문장 */
{ const s=S(); head(s,"WHAT","제목은 명사구가 아니라 완결된 주장 문장으로");
  [["점 → 면 예측","한 줄 근거·설명"],["고정식 → 학습 모델","한 줄 근거·설명"],
   ["부실검증 → 정직검증","한 줄 근거·설명"],["오탐 방치 → 스크리닝","한 줄 근거·설명"]].forEach((c,i)=>{
    const x=0.65+(i%2)*6.15, y=2.05+Math.floor(i/2)*2.15; card(s,x,y,5.9,1.9);
    num(s,x+0.3,y+0.3,String(i+1),0.52,TEAL);          // icoC(s,"map",x+0.3,y+0.3,0.52,TEAL) 로 교체 가능
    s.addText(c[0],{x:x+1.1,y:y+0.34,w:4.6,h:0.52,fontFace:F,fontSize:18,bold:true,color:NAVY,valign:"middle",margin:0});
    hair(s,x+0.35,y+1.0,5.2);
    s.addText(c[1],{x:x+0.35,y:y+1.12,w:5.2,h:0.7,fontFace:F,fontSize:12.5,color:MUTE,margin:0}); });
  foot(s,N); }

/* [비교 스토리] 기존 vs 제안 (좌우 카드 + amber 콜아웃) · 산출식=monospace, 축약 금지 */
{ const s=S(); head(s,"기존","기존 방식의 실체 — 원문 근거로, 축약 없이");
  card(s,0.65,1.95,6.05,4.4); s.addText("기존 방식",{x:0.95,y:2.15,w:5,h:0.35,fontFace:F,fontSize:14,bold:true,color:NAVY,margin:0});
  s.addText("y = 18.7849·A − 73.1857·B + 67.3290·C + …  (원문 계수 전량)",{x:0.95,y:2.7,w:5.5,h:0.6,fontFace:M,fontSize:9,color:INK,margin:0,lineSpacingMultiple:1.15});
  card(s,6.95,1.95,5.75,4.4,PANEL2); s.addText("우리 제안",{x:7.25,y:2.15,w:5,h:0.35,fontFace:F,fontSize:14,bold:true,color:TEALD,margin:0});
  card(s,6.95,5.0,5.75,1.35,AMBERSOFT);
  s.addText([{text:"핵심 콜아웃 — ",options:{bold:true,color:"8A5207"}},{text:"수치로 뒷받침되는 결정적 근거 한 줄.",options:{color:BODY}}],{x:7.2,y:5.2,w:5.3,h:0.9,fontFace:F,fontSize:11,margin:0,lineSpacingMultiple:1.15});
  foot(s,N); }

/* [이미지 슬라이드] 실물 자산(연도 표기) 좌우 2장 + 캡션 (pic 헬퍼) */
{ const s=S(); head(s,"HOW","실물 자료로 증명 — 캡션에 촬영 연도를 표기");
  // 실제로는 pic 로 교체: pic(s,"scene_wide.jpg",0.65,1.95,5.55,3.23,"전경 — 대상 · YYYY-MM-DD");
  card(s,0.65,1.95,5.55,3.23); s.addText("이미지 슬롯 → pic() 로 교체",{x:0.65,y:3.4,w:5.55,h:0.4,fontFace:F,fontSize:11,color:MUTE,align:"center",margin:0});
  card(s,6.55,1.95,5.55,3.23); s.addText("이미지 슬롯 → pic() 로 교체",{x:6.55,y:3.4,w:5.55,h:0.4,fontFace:F,fontSize:11,color:MUTE,align:"center",margin:0});
  foot(s,N); }

p.writeFile({ fileName: "deck.pptx" }).then(()=>console.log("saved deck.pptx (템플릿 빌드 OK)"));

// =====================================================
// SasoiNoMeijin.js
// 誘いの名人 ミニゲーム
// Ver 1.0
// =====================================================

(function(){

"use strict";

// -------------------------------
// CSS追加
// -------------------------------
const style = document.createElement("style");

style.textContent = `

/* =================================
初期画面
「誘いの名人」

背景画像は
sasoiScoreManager.js で
譜面ごとに切り替える
================================= */

.sasoi-panel{

width:370.5px;

height:190px;

border-radius:12px;

box-sizing:border-box;

background-color:#FFFFFF;

background-repeat:repeat;

background-position:center;

/* ここで1タイルの大きさを調整 */
background-size:500px auto;

color:#263A38;

display:flex;

flex-direction:column;

justify-content:center;

align-items:center;

font-family:sans-serif;

position:relative;

overflow:hidden;

z-index:1;

margin-top:30px;

margin-bottom:-30px;

box-shadow:


0 4px 9px
rgba(
  35,
  40,
  35,
  0.18
);


}


/* =================================
   メニューの和柄を原色で表示（白いフィルターは0％）
================================= */

.sasoi-panel::before{

  content:"";

  position:absolute;

  left:0;

  top:0;

  width:100%;

  height:100%;

  background:
    rgba(
      255,
      255,
      255,
      0
    );

  pointer-events:none;

  z-index:1;

}


.sasoi-title,
.sasoi-start-btn,
.sasoi-score-select{

  position:relative;

  z-index:2;

}

/* =================================
   タイトル
   「誘いの名人」
   タイトル画面用・強調版
================================= */

.sasoi-title{

  position:relative;

  font-size:42px;

  font-weight:500;

  font-family:
    "Yuji Boku",
    serif;

  color:#163D39;

  line-height:1.05;

  letter-spacing:2px;

  margin-bottom:8px;

  /*
     青海波の上に
     和紙の光があるように見せる
  */

  text-shadow:

    -2px -2px 0
    rgba(255,255,255,0.95),

     2px -2px 0
    rgba(255,255,255,0.95),

    -2px  2px 0
    rgba(255,255,255,0.95),

     2px  2px 0
    rgba(255,255,255,0.95),

     0 3px 0
    rgba(255,255,255,0.70),

     0 5px 7px
    rgba(10,45,42,0.40);

}

/* 10回タップの判定枠は固定し、文字だけを動かす */
.sasoi-title-text{
  display:inline-block;
  position:relative;
  pointer-events:none;
}

@media (prefers-reduced-motion: no-preference){
  .sasoi-title{
    --title-cycle:16s;
    animation:sasoiTitleFade var(--title-cycle) ease-in-out infinite;
  }

  .sasoi-title-text{
    --arrival-delay:.6s;
    --travel-time:.32s;
    animation:sasoiTitleEnter var(--title-cycle) cubic-bezier(.2,.45,.55,.85) calc(var(--arrival-delay) - var(--travel-time)) infinite backwards;
  }

  /* タン｜タタ｜タン｜タン */
  .sasoi-title-text:nth-child(2){ --arrival-delay:1.125s; }
  .sasoi-title-text:nth-child(3){ --arrival-delay:1.3s; }
  .sasoi-title-text:nth-child(4){ --arrival-delay:1.65s; }
  .sasoi-title-text:nth-child(5){ --arrival-delay:2.175s; }

  .sasoi-title-text::before{
    content:"";
    position:absolute;
    left:50%;
    top:50%;
    width:50px;
    height:50px;
    border:2px solid rgba(255,255,255,.55);
    border-radius:50%;
    box-sizing:border-box;
    box-shadow:0 0 5px rgba(255,255,255,.35);
    opacity:0;
    pointer-events:none;
    animation:sasoiTitleRipple var(--title-cycle) ease-out var(--arrival-delay) infinite;
  }

  /* Restart the entrance after the last counter overlay closes. */
  body:has(.ac-solo-modal.active, .modal.active, #soloGraphModal:not(.hidden),
           #baitSettingModal[style*="display: flex"], #nicknameModal[style*="display: flex"])
    :is(.sasoi-title, .sasoi-title-text),
  body:has(.ac-solo-modal.active, .modal.active, #soloGraphModal:not(.hidden),
           #baitSettingModal[style*="display: flex"], #nicknameModal[style*="display: flex"])
    .sasoi-title-text::before{
    animation:none;
  }
}

/* 16s cycle: 2% = .32s travel, 5% = .8s ripple. */
@keyframes sasoiTitleFade{
  0%, 81% { opacity:1; }
  88%, 100% { opacity:0; }
}

@keyframes sasoiTitleRipple{
  0%    { transform:translate(-50%,-50%) scale(.35); opacity:1; }
  .625% { transform:translate(-50%,-50%) scale(1.2); opacity:.95; }
  5%, 100% { transform:translate(-50%,-50%) scale(3); opacity:0; }
}

@keyframes sasoiTitleEnter{
  0% { transform:translateX(330px); opacity:1; }
  2%, 87.99% { transform:translateX(0); opacity:1; }
  88%, 100% { transform:translateX(0); opacity:0; }
}


/* =================================
   タイトル周囲の淡い光
================================= */

.sasoi-title::before{

  content:none;

  position:absolute;

  left:50%;

  top:50%;

  width:300px;

  height:72px;

  transform:
    translate(
      -50%,
      -50%
    );

  border-radius:50%;

  background:

    radial-gradient(
      ellipse,

      rgba(255,255,255,0.78)
      0%,

      rgba(255,255,255,0.45)
      38%,

      rgba(255,255,255,0.16)
      60%,

      transparent
      78%
    );

  filter:
    blur(4px);

  z-index:-1;

  pointer-events:none;

}


/* =================================
   タイトル下の装飾線
================================= */

.sasoi-title::after{

  content:"";

  display:block;

  width:190px;

  height:3px;

  margin:

    9px auto
    0;

  border-radius:50%;

  background:

    linear-gradient(
      to right,

      transparent 0%,

      rgba(255,255,255,0.20) 5%,

      #315F5A 18%,

      #163F3B 50%,

      #315F5A 82%,

      rgba(255,255,255,0.20) 95%,

      transparent 100%
    );

  box-shadow:

    0 1px 0
    rgba(255,255,255,0.85),

    0 2px 3px
    rgba(20,55,50,0.25);

}


/* =================================
   スタートボタン
   タイトル画面の主役
================================= */

.sasoi-start-btn{

  position:relative;

  width:136px;

  height:42px;

  margin-top:7px;

  border-radius:22px;

  box-sizing:border-box;

  border:

    2px solid
    #FFFFFF;

  background:

    linear-gradient(
      to bottom,

      #477A75 0%,

      #315F5A 42%,

      #214B47 100%
    );

  color:#FFFFFF;

  font-size:17px;

  font-weight:700;

  font-family:
    "Yuji Boku",
    serif;

  letter-spacing:2px;

  cursor:pointer;

  /*
     ボタンを青海波から
     完全に切り離す
  */

  box-shadow:

    0 0 0 1px
    rgba(18,58,53,0.85),

    0 3px 0
    rgba(9,35,32,0.60),

    0 6px 12px
    rgba(10,45,40,0.35),

    inset
    0 1px 0
    rgba(255,255,255,0.48),

    inset
    0 -2px 3px
    rgba(0,0,0,0.18);

  text-shadow:

    0 1px 2px
    rgba(0,0,0,0.55);

  transition:

    transform 0.12s ease,

    box-shadow 0.12s ease,

    background 0.12s ease;

}


@media (prefers-reduced-motion: no-preference){
  .sasoi-start-sheen{
    position:absolute;
    inset:0;
    border-radius:inherit;
    pointer-events:none;
    background:linear-gradient(115deg,
      transparent 41%, rgba(255,255,255,.12) 48%,
      rgba(255,255,240,.38) 50%, transparent 57%
    ) 100% 50% / 250% 100% no-repeat;
    animation:sasoiStartSheen 12s linear 3s infinite;
  }
}

@keyframes sasoiStartSheen{
  0% { background-position:100% 50%; }
  8%, 100% { background-position:0% 50%; }
}

/* =================================
   ボタン外側の和紙光
================================= */

.sasoi-start-btn::after{

  content:"";

  position:absolute;

  left:-7px;

  right:-7px;

  top:-7px;

  bottom:-7px;

  border-radius:26px;

  border:

    1px solid
    rgba(255,255,255,0.50);

  box-shadow:

    0 0 8px
    rgba(255,255,255,0.35);

  pointer-events:none;

}


/* =================================
   ボタン上部の光沢
================================= */

.sasoi-start-btn::before{

  content:"";

  position:absolute;

  left:14px;

  right:14px;

  top:5px;

  height:11px;

  border-radius:12px;

  background:

    linear-gradient(
      to bottom,

      rgba(255,255,255,0.48)
      0%,

      rgba(255,255,255,0.18)
      45%,

      transparent
      100%
    );

  pointer-events:none;

}


/* =================================
   hover
================================= */

.sasoi-start-btn:hover{

  background:

    linear-gradient(
      to bottom,

      #548984 0%,

      #396C66 42%,

      #28534E 100%
    );

  box-shadow:

    0 0 0 1px
    rgba(18,58,53,0.85),

    0 3px 0
    rgba(9,35,32,0.60),

    0 7px 15px
    rgba(10,45,40,0.42),

    inset
    0 1px 0
    rgba(255,255,255,0.55),

    inset
    0 -2px 3px
    rgba(0,0,0,0.15);

}


/* =================================
   press
================================= */

.sasoi-start-btn:active{

  transform:
    translateY(2px);

  box-shadow:

    0 0 0 1px
    rgba(18,58,53,0.85),

    0 1px 0
    rgba(9,35,32,0.60),

    0 3px 6px
    rgba(10,45,40,0.28),

    inset
    0 2px 5px
    rgba(0,0,0,0.22);

}


/* =================================
   譜面選択
   1行表示
================================= */

.sasoi-score-select{

  position:relative;

  width:350px;

  height:44px;

  margin-top:4px;

  padding:
    0 42px 0 20px;

  box-sizing:border-box;

  display:flex;

  align-items:center;

  justify-content:center;

  border-radius:19px;


  /* =================================
     譜面ごとのテーマカラー

     JavaScriptから変更される

     第壱譜 → 藍
     第弐譜 → 深緑
     第参譜 → えんじ
  ================================= */

  --sasoi-score-color:#294C60;


  background:

    linear-gradient(
      to bottom,

      rgba(255,255,255,0.96) 0%,

      rgba(244,240,225,0.92) 100%
    );

  border:
    1px solid
    rgba(255,255,255,0.98);

  box-shadow:

    0 1px 0
    rgba(255,255,255,0.90),

    0 2px 5px
    rgba(20,55,50,0.20);

  color:
    var(--sasoi-score-color);

  font-family:
    "Yuji Boku",
    serif;

  z-index:10;

}


/* =================================
   譜面文字
================================= */

.sasoi-score-select-text{

  display:flex;

  align-items:center;

  justify-content:center;

  gap:6px;

  width:100%;

  min-width:0;

  white-space:nowrap;

}

/* =================================
   選択中
   譜面名を少し拡大
================================= */

.sasoi-score-select-text.is-selected{

  transform:
    scale(1.06);

  opacity:1;

}

/* =================================
   譜面切り替えアニメーション
================================= */

.sasoi-score-select-text{

  transition:
    transform 0.22s ease,
    opacity 0.22s ease;

}


/* =================================
   上へ抜ける
================================= */

.sasoi-score-select-text.slide-out-up{

  animation:
    sasoiScoreSlideOutUp
    0.22s
    ease-in
    forwards;

}


/* =================================
   下から入る
================================= */

.sasoi-score-select-text.slide-in-from-down{

  animation:
    sasoiScoreSlideInFromDown
    0.25s
    ease-out
    forwards;

}


/* =================================
   下へ抜ける
================================= */

.sasoi-score-select-text.slide-out-down{

  animation:
    sasoiScoreSlideOutDown
    0.22s
    ease-in
    forwards;

}


/* =================================
   上から入る
================================= */

.sasoi-score-select-text.slide-in-from-up{

  animation:
    sasoiScoreSlideInFromUp
    0.25s
    ease-out
    forwards;

}


/* =================================
   上へ抜ける
================================= */

@keyframes sasoiScoreSlideOutUp{

  0%{

    transform:
      translateY(0)
      scale(1.06);

    opacity:1;

  }

  100%{

    transform:
      translateY(-18px)
      scale(0.98);

    opacity:0;

  }

}


/* =================================
   下から入る
================================= */

@keyframes sasoiScoreSlideInFromDown{

  0%{

    transform:
      translateY(18px)
      scale(0.98);

    opacity:0;

  }

  100%{

    transform:
      translateY(0)
      scale(1.06);

    opacity:1;

  }

}


/* =================================
   下へ抜ける
================================= */

@keyframes sasoiScoreSlideOutDown{

  0%{

    transform:
      translateY(0)
      scale(1.06);

    opacity:1;

  }

  100%{

    transform:
      translateY(18px)
      scale(0.98);

    opacity:0;

  }

}


/* =================================
   上から入る
================================= */

@keyframes sasoiScoreSlideInFromUp{

  0%{

    transform:
      translateY(-18px)
      scale(0.98);

    opacity:0;

  }

  100%{

    transform:
      translateY(0)
      scale(1.06);

    opacity:1;

  }

}


/* =================================
   譜面切り替えアニメーション
================================= */

.sasoi-score-select-text.slide-from-bottom{

  animation:
    sasoiScoreSlideFromBottom
    0.30s
    ease-out;

}


.sasoi-score-select-text.slide-from-top{

  animation:
    sasoiScoreSlideFromTop
    0.30s
    ease-out;

}


/* =================================
   下から上へ
================================= */

@keyframes sasoiScoreSlideFromBottom{

  0%{

    opacity:0;

    transform:
      translateY(20px)
      scale(1.06);

  }

  100%{

    opacity:1;

    transform:
      translateY(0)
      scale(1.06);

  }

}


/* =================================
   上から下へ
================================= */

@keyframes sasoiScoreSlideFromTop{

  0%{

    opacity:0;

    transform:
      translateY(-20px)
      scale(1.06);

  }

  100%{

    opacity:1;

    transform:
      translateY(0)
      scale(1.06);

  }

}


/* =================================
   譜面番号
================================= */

.sasoi-score-select-name{

  font-size:15px;

  font-weight:600;

  color:
    var(--sasoi-score-color);

  flex-shrink:0;

}


/* =================================
   譜面タイトル
================================= */

.sasoi-score-select-title{

  font-size:18px;

  font-weight:600;

  color:
    var(--sasoi-score-color);

  white-space:nowrap;

  overflow:hidden;

  text-overflow:ellipsis;

  min-width:0;

  flex:1;

}


/* =================================
   難易度
================================= */

.sasoi-score-select-difficulty{

  font-size:11px;

  font-weight:600;

  color:
    var(--sasoi-score-color);

  white-space:nowrap;

  flex-shrink:0;

  letter-spacing:0.5px;

  text-shadow:

    0 1px 0
    rgba(255,255,255,0.95);

}


/* =================================
   ▲▼
================================= */

.sasoi-score-select-arrows{

  position:absolute;

  right:5px;

  top:50%;

  transform:
    translateY(-50%);

  display:flex;

  flex-direction:column;

  align-items:center;

  justify-content:center;

  gap:0;

  z-index:20;

}


/* =================================
   ▲▼ボタン
================================= */

.sasoi-score-select-arrow{

  width:22px;

  height:15px;

  padding:0;

  margin:0;

  border:0;

  background:transparent;

  color:
    var(--sasoi-score-color);

  font-size:11px;

  font-weight:bold;

  font-family:sans-serif;

  line-height:15px;

  display:flex;

  align-items:center;

  justify-content:center;

  cursor:pointer;

}


.sasoi-score-select-arrow:hover{

  color:
    var(--sasoi-score-color);

}


.sasoi-score-select-arrow:active{

  transform:
    scale(0.88);

}

/* =================================
   譜面選択
   スライドアニメーション
================================= */


/* ---------------------------------
   スライド準備状態
--------------------------------- */

.sasoi-score-select-text.is-sliding{

  transition:none;

}


/* ---------------------------------
   下から入ってくる
   ▲を押したとき
--------------------------------- */

.sasoi-score-select-text.slide-from-bottom{

  animation:
    sasoiScoreSlideFromBottom
    0.28s
    ease-out;

}


/* ---------------------------------
   上から入ってくる
   ▼を押したとき
--------------------------------- */

.sasoi-score-select-text.slide-from-top{

  animation:
    sasoiScoreSlideFromTop
    0.28s
    ease-out;

}


/* =================================
   下 → 上
================================= */

@keyframes sasoiScoreSlideFromBottom{

  0%{

    opacity:0;

    transform:
      translateY(18px)
      scale(1.02);

  }

  100%{

    opacity:1;

    transform:
      translateY(0)
      scale(1.02);

  }

}


/* =================================
   上 → 下
================================= */

@keyframes sasoiScoreSlideFromTop{

  0%{

    opacity:0;

    transform:
      translateY(-18px)
      scale(1.02);

  }

  100%{

    opacity:1;

    transform:
      translateY(0)
      scale(1.02);

  }

}

/* =================================
メニュー誘技クリア表示
================================= */

.sasoi-score-select-clear {
position: absolute;

right: 25px;
top: 50%;

transform: translateY(-50%) rotate(-8deg);

width: 92px;
height: 42px;

display: flex;
align-items: center;
justify-content: center;

box-sizing: border-box;

border: 3px solid #b33a3a;
border-radius: 6px;

color: #b33a3a;

background: transparent;

font-family: "Yuji Boku", serif;
font-size: 14px;
font-weight: bold;

letter-spacing: 1px;

white-space: nowrap;

z-index: 15;

pointer-events: none;

opacity: 0;

transition: opacity 0.2s ease;
}

.sasoi-score-select-clear.show {
opacity: 1;
animation: sasoiClearMenuBlink 3s ease-in-out infinite;
}

@keyframes sasoiClearMenuBlink {
0% {
opacity: 0.45;
}

50% {
opacity: 1;
}

100% {
opacity: 0.45;
}
}



/* =================================
   ゲーム画面
   金箔・金屏風風
================================= */

.sasoi-game {

  display:none;

  position:relative;

  width:370.5px;
  height:190px;

  border-radius:12px;

/* =================================
金箔・金屏風風
上品で深みのある黄金色
================================= */

background:


/* ---------------------------------
   金箔の細かな光
--------------------------------- */

repeating-linear-gradient(
  92deg,
  rgba(255,248,205,0.12) 0px,
  rgba(255,248,205,0.12) 1px,
  transparent 1px,
  transparent 4px
),

/* ---------------------------------
   金箔の濃淡
--------------------------------- */

linear-gradient(
  to bottom,
  #F2D878 0%,
  #D8B447 38%,
  #B88A25 70%,
  #8A5C12 100%
),

/* ---------------------------------
   ベース
--------------------------------- */

#D8B447;


/* =================================
金箔・金属の立体感
================================= */

box-shadow:


0 4px 10px
rgba(45,30,5,0.32),

inset
0 2px 0
rgba(255,248,210,0.65),

inset
0 -4px 8px
rgba(70,40,0,0.24);


  overflow:hidden;

  box-sizing:border-box;


  /* =================================
     現在の下端位置を基準に
     上方向へ30px拡張
  ================================= */

  margin-top:30px;

  margin-bottom:-30px;

}

/* 右下と左上の亀甲柄。目地には地の金箔を残す。 */
.sasoi-game::before,
.sasoi-game::after{
  content:"";
  position:absolute;
  pointer-events:none;
  background:var(--sasoi-game-pattern, none) center / 350px auto repeat;
  -webkit-mask:var(--sasoi-tiles) center / contain no-repeat;
  mask:var(--sasoi-tiles) center / contain no-repeat;
}

/* 六角形28×32px、横30px・縦26px間隔で半列ずつずらす */
.sasoi-game::before{
  right:0;
  bottom:0;
  width:160px;
  height:68px;
  --sasoi-tiles:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 68'%3E%3Cpath fill='white' d='M70 -8l14 8v16l-14 8l-14-8v-16Z M100 -8l14 8v16l-14 8l-14-8v-16Z M130 -8l14 8v16l-14 8l-14-8v-16Z M160 -8l14 8v16l-14 8l-14-8v-16Z M85 18l14 8v16l-14 8l-14-8v-16Z M115 18l14 8v16l-14 8l-14-8v-16Z M145 18l14 8v16l-14 8l-14-8v-16Z M100 44l14 8v16l-14 8l-14-8v-16Z M130 44l14 8v16l-14 8l-14-8v-16Z M160 44l14 8v16l-14 8l-14-8v-16Z'/%3E%3C/svg%3E");
}

/* 左上は3・3・2枚。左枠まで亀甲柄を延長 */
.sasoi-game::after{
  left:0;
  top:0;
  width:112px;
  height:60px;
  --sasoi-tiles:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 60'%3E%3Cpath fill='white' d='M8 -12l14 8v16l-14 8l-14-8v-16Z M38 -12l14 8v16l-14 8l-14-8v-16Z M68 -12l14 8v16l-14 8l-14-8v-16Z M-7 14l14 8v16l-14 8l-14-8v-16Z M23 14l14 8v16l-14 8l-14-8v-16Z M53 14l14 8v16l-14 8l-14-8v-16Z M8 40l14 8v16l-14 8l-14-8v-16Z M38 40l14 8v16l-14 8l-14-8v-16Z'/%3E%3C/svg%3E");
}

/* リトライボタン */
#sasoiRestartBtn{

  position:absolute;

  left:55%;
  bottom:1px;

  transform:translateX(-50%);

  width:90px;
  height:20px;

  font-size:14px;

  border:none;

  border-radius:8px;

  background:
    linear-gradient(
      180deg,
      #499ddd, #2072b6 55%,
      #185994
    );

  color:#ffffff;

  display:flex;
  justify-content:center;
  align-items:center;


  font-family:"Yuji Boku",serif;

}


/* リトライ：押した瞬間 */
#sasoiRestartBtn:active{

  background:
    linear-gradient(
      180deg,
      #2675b5,
      #1d5d92
    );

}


/* =================================
   戻るボタン
================================= */

.sasoi-back-btn{
  position:absolute;
  /* 水槽の左端に合わせ、右端は従来の32% + 34pxに保つ */
  left:calc(35% - 43px);
  right:calc(68% - 34px);
  bottom:1px;
  width:auto;
  height:20px;

  font-size:14px;

  border:none;

  border-radius:8px;

  background:
    linear-gradient(
      180deg,
      #7a8893, #54616d 55%,
      #404d59
    );

  color:#ffffff;

  display:flex;
  justify-content:center;
  align-items:center;


  font-family:"Yuji Boku",serif;

}


/* 戻る：押した瞬間 */
.sasoi-back-btn:active{

  background:
    linear-gradient(
      180deg,
      #4b5660,
      #39434b
    );

}


/* 光沢と押し込みは陰影だけで表現し、操作位置を固定する */
#sasoiRestartBtn,
.sasoi-back-btn{
  box-shadow:inset 0 1px 1px #ffffff9c, inset 0 -2px 2px #08162655, 0 1px 3px #0006;
  text-shadow:0 1px 1px #07162699;
}
#sasoiRestartBtn:active,
.sasoi-back-btn:active{
  box-shadow:inset 0 2px 3px #08162680, inset 0 -1px 1px #ffffff40;
}

/* 電動リール全般 */

.sasoi-rod{

  position:absolute;

  left:39px;

  top:72px;

  display:flex;

  flex-direction:column;

  align-items:center;

  z-index:2;

}

/* 穂先〇 */

.sasoi-tip{

  width:26px;

  height:26px;

  border-radius:50%;

  border:4px solid white;

  background:
    rgba(255,255,255,0.15);

  box-shadow:
    0 0 0 1px rgba(255,255,255,0.45);

  display:flex;

  justify-content:center;

  align-items:center;

  box-sizing:border-box;


  /* ★ 波紋の基準位置 */
  position:relative;

}

/* =================================
   PERFECT専用・穂先○から広がる波紋
================================= */

.sasoi-perfect-ripple{

  position:absolute;

  /* ★ 穂先○の中心 */
  left:50%;
  top:50%;

  /* ★ 穂先○そのものと同じ大きさから開始 */
  width:26px;
  height:26px;

  border:
    2px solid
    rgba(201,247,255,0.95);

  border-radius:50%;

  box-sizing:border-box;

  pointer-events:none;

  /* ★ 必ず穂先○の中心を基準にする */
  transform:
    translate(-50%,-50%)
    scale(0.7);

  opacity:1;

  z-index:20;

  box-shadow:

    0 0 4px
    rgba(255,255,255,0.95),

    0 0 10px
    rgba(112,221,255,0.65);

  animation:
    sasoiPerfectRipple
    0.3s
    linear
    forwards;

}


/* 波紋の中心にだけ、短い白い光を重ねる */
.sasoi-perfect-ripple::before{
  content:"";
  position:absolute;
  inset:3px;
  border-radius:50%;
  background:white;
  animation:sasoiPerfectFlash 90ms ease-out forwards;
}

@keyframes sasoiPerfectFlash{
  from{ opacity:0.95; transform:scale(1.35); }
  to{ opacity:0; transform:scale(0.7); }
}

/* =================================
   外側へパーッと広がる
================================= */

@keyframes sasoiPerfectRipple{

  /* -----------------------------
     発生
  ----------------------------- */

  0%{

    transform:
      translate(-50%,-50%)
      scale(0.7);

    opacity:1;

  }


  /* -----------------------------
     穂先○を一度包む
  ----------------------------- */

  15%{

    transform:
      translate(-50%,-50%)
      scale(1.25);

    opacity:0.95;

  }


  /* -----------------------------
     外側へ広がる
  ----------------------------- */

  40%{

    transform:
      translate(-50%,-50%)
      scale(2.05);

    opacity:0.70;

  }


  /* -----------------------------
     ゆっくり広がりながら薄くなる
  ----------------------------- */

  70%{

    transform:
      translate(-50%,-50%)
      scale(2.65);

    opacity:0.35;

  }


  /* -----------------------------
     消える
  ----------------------------- */

  100%{

    transform:
      translate(-50%,-50%)
      scale(3.0);

    opacity:0;

  }

}


/* =================================
   穂先｜
   ================================= */

.sasoi-line{

  width:4px;

  height:30px;

  background:
  repeating-linear-gradient(
    to bottom,

    #ffffff 0px,
    #ffffff 5px,

    #ff4d4d 5px,
    #ff4d4d 6px,

    #ffffff 6px,
    #ffffff 11px,

    #222222 11px,
    #222222 12px
  );

  /* ---------------------------------
     穂先取り付け部の基準
  --------------------------------- */

  position:relative;

}


/* =================================
穂先取り付け部
赤い長方形
================================= */

.sasoi-line::after{

content:"";

position:absolute;

bottom:-4px;

left:50%;

transform:
translateX(-50%);

width:6px;

height:10px;

/* =================================
赤黒いダークレッド
================================= */

background:
var(
  --sasoi-reel-body-gradient,
  linear-gradient(
    to right,
    #5a0b0b 0%,
    #8a1717 35%,
    #b52d2d 55%,
    #c43a3a 100%
  )
);


border-radius:2px;

box-shadow:


inset 0 1px 1px
rgba(255,255,255,0.22),

inset 0 -1px 2px
rgba(0,0,0,0.45),

0 1px 2px
rgba(0,0,0,0.45);


}

/* =================================
電動リール
踏ん張りレッグ
本体とたたき台の間
黒寄りグレー調整版
================================= */

.sasoi-reel-leg{

position:absolute;

/* ---------------------------------
現在うまくいっている位置
--------------------------------- */

left:46px;

top:128px;

/* ---------------------------------
踏ん張りレッグの大きさ
--------------------------------- */

width:12px;

height:15px;

box-sizing:border-box;

/* ---------------------------------
中空
中央は透明
--------------------------------- */

background:
transparent;

/* ---------------------------------
黒寄りの金属フレーム
左右の縦線だけ細く
--------------------------------- */

border-top:
3px solid
#686868;

border-bottom:
2px solid
#5a5a5a;

border-left:
1px solid
#626262;

border-right:
1px solid
#626262;



/* ---------------------------------
少しだけ金具らしい形状
上側の角を小さく
--------------------------------- */

clip-path:
polygon(
8% 0%,
92% 0%,

100% 6%,
100% 92%,

82% 100%,
18% 100%,

0% 92%,
0% 6%
);


/* ---------------------------------
黒寄りの金属感
--------------------------------- */

box-shadow:

inset
1px 0 1px
rgba(255,255,255,0.28),

inset
-1px 0 2px
rgba(0,0,0,0.65),

0 1px 3px
rgba(0,0,0,0.55);

/* ---------------------------------
縦向き
--------------------------------- */

transform:none;

transform-origin:
top center;

/* ---------------------------------
レイヤー
たたき台より前
本体より後ろ
--------------------------------- */

z-index:1;

pointer-events:none;

}




/* =================================
電動リール本体（くびれ形状）
底面ポッコリ・半円強調版
================================= */

.sasoi-weight{

width:18px;

height:52px;

/* =================================
赤黒いダークレッド
================================= */

background:
var(
  --sasoi-reel-body-gradient,
  linear-gradient(
    to right,
    #5a0b0b 0%,
    #8a1717 35%,
    #b52d2d 55%,
    #c43a3a 100%
  )
);


/* =================================
電動リール 横から見た流線型
底面を丸く膨らませる
================================= */

clip-path:polygon(


35% 0%,
65% 0%,

84% 5%,
95% 15%,
98% 28%,
98% 36%,

93% 48%,
88% 60%,
86% 68%,

88% 77%,
92% 84%,
94% 89%,
93% 93%,
89% 96%,
83% 98%,
75% 99.3%,

66% 99.8%,
58% 100%,
50% 100%,
42% 100%,
34% 99.8%,
25% 99.3%,

17% 98%,
11% 96%,
7% 93%,
6% 89%,
8% 84%,
12% 77%,

14% 68%,
12% 60%,
7% 48%,

2% 36%,
2% 28%,
5% 15%,
16% 5%


);

margin-top:0;

display:flex;

flex-direction:column;

align-items:center;

box-sizing:border-box;

padding-top:2px;

cursor:pointer;

touch-action:none;

user-select:none;

-webkit-tap-highlight-color:
transparent;

/* =================================
立体感
================================= */

box-shadow:


inset
0 -2px 4px
rgba(0,0,0,.38),

inset
0 0 6px
rgba(255,255,255,.28),

0 2px 4px
rgba(0,0,0,.40);


}



/* =================================
電動リールのスプール
================================= */

.sasoi-spool{

width:12px;

height:12px;

min-width:12px;

min-height:12px;

aspect-ratio:1 / 1;

border-radius:50%;

background:

/* 中心点 */
radial-gradient(
circle 0.35px at 50% 50%,
#222222 0,
#222222 0.35px,
transparent 0.6px
),

/* スプール本体 */
radial-gradient(
circle,

#d9a441 0%,
#d9a441 22%,

#222 25%,
#222 65%,

#777 70%,
#333 100%
);



border:1px solid #999;

box-sizing:border-box;

flex-shrink:0;

margin-top:1px;

margin-bottom:1px;

/* 糸留めの基準 */
position:relative;

}


/* =================================
糸留め金
真ちゅう製・3方向
================================= */

.sasoi-line-stop{

position:absolute;

width:1.5px;

height:2.2px;

/* ---------------------------------
真ちゅう風
--------------------------------- */

background:
linear-gradient(
to right,
#76521c 0%,
#d0a84f 35%,
#e0bd68 50%,
#a87828 100%
);

border-radius:0.5px;

z-index:5;

/* ---------------------------------
金属感
--------------------------------- */

box-shadow:


0 0 0.5px
rgba(255,220,130,0.9),

0 0.5px 1px
rgba(0,0,0,0.8);


/* ---------------------------------
回転の中心
--------------------------------- */

transform-origin:
center center;

}

/* =================================
12時方向
================================= */

.sasoi-line-stop.stop-12{

top:0px;

left:50%;

transform:
translateX(-50%);

}

/* =================================
4時方向
元の60度を維持
================================= */

.sasoi-line-stop.stop-4{

right:0px;

bottom:2px;

transform:
rotate(-60deg);

}

/* =================================
8時方向
元の-60度を維持
================================= */

.sasoi-line-stop.stop-8{

left:0px;

bottom:2px;

transform:
rotate(60deg);

}



/* =================================
ロックフリーレバー
================================= */

.sasoi-spool::after{

content:"";

position:absolute;

bottom:-3px;

left:50%;

transform:
translateX(-50%);

width:9px;

height:1.5px;

background:#1a1a1a;

border-radius:1px;

box-shadow:
0 0.5px 1px
rgba(0,0,0,0.5);

}



/* =================================
上部の黒い長方形
================================= */

.sasoi-spool::before{

content:"";

position:absolute;

top:-6px;

left:50%;

transform:
translateX(-50%);

width:3px;

height:5px;

background:#363636;

border-radius:0.5px;

z-index:10;

pointer-events:none;

}




/* 電動リールの表示盤 */
.sasoi-display {
margin-top: 4px;
flex-shrink: 0;


width: 6px;
height: 6px;

background: #b8b8b8;
border: 1px solid #555;
border-radius: 2px;

color: #222;
font-size: 3px;
font-family: "DSEG7";
line-height: 5px;

display: flex;
justify-content: center;
align-items: center;
text-align: center;

box-shadow: inset 0 0 2px rgba(0,0,0,.35);

/* 台形を正しく背後に配置するための相対設定 */
position: relative;
overflow: visible;


}


/* 電動リールの表示盤の「後ろ側」台形 */
.sasoi-display::before {
  content: "";
  position: absolute;

  top: -2px;
  bottom: -9px;
  left: -2px;
  right: -2px;

  background: #1a1a1a;
  z-index: -1;

  clip-path: polygon(
    0% 0%,     /* 左上 */
    100% 0%,   /* 右上 */
    85% 100%,  /* 右下 */
    15% 100%   /* 左下 */
  );
}

/* 電動リールの表示盤の「後ろ側」台形の「さらに後ろ」に敷く白縁用台形 */
.sasoi-display::after {
  content: "";
  position: absolute;

  /* 黒台形より全方向に「0.5px〜1px」大きく広げて白フチにする */
  top: -2.5px;
  bottom: -9.5px;
  left: -2.5px;
  right: -2.5px;

  background: #ffffff; /* 白縁の色 */
  z-index: -2; /* 黒台形のさらに後ろへ配置 */

  /* 白縁用の台形（ほぼ同じ比率） */
  clip-path: polygon(
    0% 0%,
    100% 0%,
    85% 100%,
    15% 100%
  );
}

/* 電動リールの操作ボタン */

.sasoi-button{

  width:2px;
  height:2px;

  border-radius:50%;

  margin-top:1px;
  margin-bottom:1.5px;

  background:
  radial-gradient(
    circle at 30% 30%,
    #d9ffff,
    #6fdcff 55%,
    #1c90d8 100%
  );

  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.7),
    0 0 2px rgba(0,0,0,.45);

  flex-shrink:0;

}

/* =================================
下側の操作ボタン
グレー
================================= */

.sasoi-button-second{

margin-top:0px;

background:
radial-gradient(
circle at 30% 30%,
#f0f0f0,
#a8a8a8 55%,
#555555 100%
);

box-shadow:
inset 0 1px 1px
rgba(255,255,255,.7),


0 0 2px
rgba(0,0,0,.55);


}



/* Tok.DoT ロゴ（リール用） */
.sasoi-label {
  margin-top: -8px; /* ★負の値を大きくすると、さらに上に移動します */
  flex-shrink: 0;
}

.sasoi-label .tokdot-name{
  font-family:'BBH Hegarty',sans-serif;
  font-size:8px;
  font-weight:normal;
  letter-spacing:-0.01em;
  color:white;
  line-height:1;
}

.sasoi-label .tokdot-dot{
  color:#FF8C00;
}


/* たたき台 */
.sasoi-black{

  position:absolute;

  left:26px;

  top:125px;

  width:48px;

  height:70px;

  /* ★ ベースの黒 */
  background-color:#252525;

  /* ★ 細かい斜めクロス模様 */
  background-image:
    linear-gradient(
      45deg,
      transparent 43%,
      rgba(255,255,255,0.16) 44%,
      rgba(255,255,255,0.16) 56%,
      transparent 57%
    ),
    linear-gradient(
      -45deg,
      transparent 43%,
      rgba(255,255,255,0.16) 44%,
      rgba(255,255,255,0.16) 56%,
      transparent 57%
    );

  /* ★ 細かいクロス */
  background-size:6px 6px;

  /* ★ 外周を黒く */
  border:2px solid #151515;

  border-radius:4px;

  /* ★ 黒縁をほんの少しだけ立体的に */
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.12),
    inset 0 -1px 0 rgba(0,0,0,0.65),
    0 1px 2px rgba(0,0,0,0.55);

  z-index:0;

}

/* リール本体左右ボタン */
.sasoi-side-button {
position: absolute;
top: 68px;
width: 6px;
height: 6px;
border-radius: 1px;
box-sizing: border-box;
z-index: 0;


background:
var(
  --sasoi-reel-body-gradient,
  linear-gradient(
    to right,
    #5a0b0b 0%,
    #8a1717 35%,
    #b52d2d 55%,
    #c43a3a 100%
  )
);


}

.sasoi-side-button-left {
left: 3px;
}

.sasoi-side-button-right {
right: 3px;
}



/* 流れてくる表示 */

.sasoi-flow{

  position:absolute;

  left:0px;

  top:70px;

  font-size:20px;

  letter-spacing:5px;

  /* 譜面本体の色 */
  color:#ffffff;

  white-space:nowrap;

  z-index:3;

  pointer-events:none;

  will-change:transform;

}

.sasoi-flow span{

  position:absolute;

  opacity:1;

  left:0;

}


/* =================================
カウントダウン「m」表示
================================= */

.sasoi-flow span[data-type="count"]::after {

content: "m";

font-size: 0.80em;

font-family:sans-serif;

margin-left: -2px;

vertical-align: middle;

display: inline-block;

transform: translateY(-2px);

}



@keyframes sasoiPop{

  from{

    opacity:0;

    transform:scale(0.3);

  }


  to{

    opacity:1;

    transform:scale(1);

  }

}



/* =================================
   誘いの名人
   タッチボタン
================================= */

.sasoi-touch{

  position:absolute;

  right:22px;

  top:102px;

  width:78px;

  height:78px;

  border-radius:50%;

  border:3px solid white;

  color:white;

  /* 通常時：侍ブルー */
  background:
    radial-gradient(ellipse 72% 52% at 43% 5%, #ffffff4d, transparent 90%),
    linear-gradient(#286cc0, #1E5AA8 50%, #124484) #1E5AA8;
  box-shadow:
    inset 0 2px 2px #ffffff66,
    inset 0 -4px 5px #07295066,
    0 2px 4px #26170655;
  text-shadow:0 1px 2px #092b60;

  display:flex;

  justify-content:center;

  align-items:center;

  font-size:26px;

  z-index:4;

  user-select:none;
  -webkit-user-select:none;

  touch-action:none;

  -webkit-touch-callout:none;

  -webkit-user-drag:none;
  user-drag:none;

  /* 色をなめらかに変化させるをOFF */
  transition: none;

}


/* =================================
   指を置いている間
   ================================= */

.sasoi-touch.active{

  /* 押している間：明るいオレンジ系 */
  background:linear-gradient(#e79824, #F4B942 55%, #ffcd63) #F4B942;
  box-shadow:inset 0 3px 5px #873c0066, inset 0 -1px 2px #fff6c280;
  text-shadow:0 1px 2px #8b4200;


  /* 光彩を一時停止（検証用） */
  /*
  box-shadow:
    0 0 10px rgba(255,213,79,0.75),
    0 0 20px rgba(255,213,79,0.45);
  */

  /* 少しだけ沈む */
  transform:scale(0.96);

}



/* 穂先横ライン */

.sasoi-horizontal{

  position:absolute;

  left:0;

  width:100%;

  height:1px;

  background:white;

  opacity:0.7;

}

/* =================================
   中央の釣り穴ライン
   深めのエメラルドグリーン
================================= */

.sasoi-center-line{

  position:absolute;

  left:0;

  top:60px;

  width:100%;

  height:60px;

  /* ★ 深めのエメラルドグリーングラデーション */

  background:
    linear-gradient(
      to bottom,
      rgba(34,112,101,0.96),
      rgba(28,96,87,0.94) 35%,
      rgba(20,79,72,0.93) 60%,
      rgba(10,55,52,0.97)
    );

  /* ★ 水中の柔らかい光 */

  box-shadow:
    inset 0 6px 12px
    rgba(150,235,220,0.13),

    inset 0 -7px 12px
    rgba(0,30,28,0.25);

  z-index:1;

}


/* =================================
   中央ライン上下のステンレス縁
   ================================= */

.sasoi-edge{

  position:absolute;

  left:0;

  width:100%;

  height:4px;

  /* ★ ステンレス風の金属グラデーション */
  background:
    linear-gradient(
      to bottom,
      #F2F4F5 0%,
      #BFC5C8 25%,
      #8E969B 50%,
      #D9DDDF 75%,
      #F5F6F7 100%
    );

  /* ★ 金属の反射感 */
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.85),
    inset 0 -1px 0 rgba(40,50,55,0.45),
    0 0 2px rgba(220,230,235,0.45);

  z-index:2;

}


.sasoi-edge.top{

  top:56px;

}


.sasoi-edge.bottom{

  top:118px;

}


/* ゲーム表示全体位置調整 */

.sasoi-rod,
.sasoi-flow {

  transform:translateY(5px);

}

/* 穂先ヒット演出 */

.sasoi-tip.hit{

  animation:sasoiTipShake 0.05s infinite;

}


@keyframes sasoiTipShake{

  0%{
    transform:translateX(0);
  }

  25%{
    transform:translateX(-3px);
  }

  50%{
    transform:translateX(3px);
  }

  75%{
    transform:translateX(-3px);
  }

  100%{
    transform:translateX(0);
  }

}

/* =================================
   ◎ 魚が掛かった時の控えめなブルブル
   ================================= */

.sasoi-tip.fish-on{

  animation:
    sasoiFishOnShake
    0.35s
    ease-in-out
    infinite;

}


/* =================================
   魚が掛かった時のブルブル
   ================================= */

@keyframes sasoiFishOnShake{

  0%{

    transform:
      translateX(0)
      translateY(0)
      rotate(0deg)
      scale(1);

  }

  10%{

    transform:
      translateX(-1.5px)
      translateY(-1px)
      rotate(-0.7deg)
      scale(1.01);

  }

  20%{

    transform:
      translateX(2px)
      translateY(1px)
      rotate(0.9deg)
      scale(1.02);

  }

  30%{

    transform:
      translateX(-2px)
      translateY(-1.5px)
      rotate(-1deg)
      scale(1.02);

  }

  40%{

    transform:
      translateX(2px)
      translateY(1.5px)
      rotate(0.9deg)
      scale(1.02);

  }

  50%{

    transform:
      translateX(-1.5px)
      translateY(-1px)
      rotate(-0.7deg)
      scale(1.01);

  }

  60%{

    transform:
      translateX(1.5px)
      translateY(1px)
      rotate(0.6deg)
      scale(1.01);

  }

  70%{

    transform:
      translateX(-1px)
      translateY(-1px)
      rotate(-0.5deg)
      scale(1.01);

  }

  80%{

    transform:
      translateX(1px)
      translateY(0.5px)
      rotate(0.4deg)
      scale(1.01);

  }

  90%{

    transform:
      translateX(-0.5px)
      translateY(-0.5px)
      rotate(0deg)
      scale(1);

  }

  100%{

    transform:
      translateX(0)
      translateY(0)
      rotate(0deg)
      scale(1);

  }

}

/* ==========================================
   誘いの名人 デバッグ表示
========================================== */

.sasoi-debug{

  position:absolute;

  top:35px;
  left:5px;

  width:calc(100% - 10px);

  height:18px;

  background:rgba(0,0,0,0.35);

  border-radius:6px;

  color:white;

  font-size:10px;

  font-family:monospace;

  display:flex;

  justify-content:center;

  align-items:center;

  white-space:nowrap;

  z-index:20;

}


/* ==========================================
   誘いの名人 判定表示
========================================== */

.sasoi-judgement-display{

  position:
    absolute;

  left:
    calc(39px + 13px);

  top:
    31px;

  transform:
    translateX(-50%);

  z-index:
    100;

  /* ---------------------------------
     判定プレート
  --------------------------------- */

  min-width:
    52px;

  height:
    20px;

  padding:
    0 8px;

  box-sizing:
    border-box;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  /* ---------------------------------
     通常時は背景なし
  --------------------------------- */

  background:
    transparent;

  border:
    1px solid
    transparent;

  border-radius:
    6px;

  /* ---------------------------------
     通常時は影なし
  --------------------------------- */

  box-shadow:
    none;

  /* ---------------------------------
     文字
  --------------------------------- */

  font-size:
    13px;

  font-weight:
    900;

  letter-spacing:
    1px;

  line-height:
    1;

  text-align:
    center;

  white-space:
    nowrap;

  pointer-events:
    none;

  color:
    white;

  text-shadow:
    0 1px 2px
    rgba(0,0,0,0.7);

}


/* ==========================================
   判定が出たときだけプレートを表示
========================================== */

.sasoi-judgement-display.perfect,
.sasoi-judgement-display.good,
.sasoi-judgement-display.bad,
.sasoi-judgement-display.miss,
.sasoi-judgement-display.hit,
.sasoi-judgement-display.lost{

  background:
    linear-gradient(
      180deg,
      rgba(35, 45, 55, 0.96),
      rgba(10, 15, 20, 0.96)
    );

  border:
    1px solid
    rgba(255,255,255,0.35);

  box-shadow:
    0 2px 5px
    rgba(0,0,0,0.45),

    inset 0 1px 0
    rgba(255,255,255,0.18);

}

/* ==========================================
   PERFECT
========================================== */

.sasoi-judgement-display.perfect{

  font-size:
    13px;

  background:
    linear-gradient(
      180deg,
      rgba(40, 150, 220, 0.98),
      rgba(20, 75, 150, 0.98)
    );

}

@media (prefers-reduced-motion: no-preference){
  .sasoi-judgement-display.perfect{
    animation:sasoiPerfectPop 100ms ease-out;
  }
}

@keyframes sasoiPerfectPop{
  0%{ transform:translateX(-50%) scale(0.85); }
  50%{ transform:translateX(-50%) scale(1.15); }
  100%{ transform:translateX(-50%) scale(1); }
}

@media (prefers-reduced-motion: reduce){
  .sasoi-perfect-ripple::before{ content:none; }
  .sasoi-perfect-ripple{ animation-name:sasoiPerfectFade; }
}

@keyframes sasoiPerfectFade{
  from{ opacity:0.8; }
  to{ opacity:0; }
}


/* ==========================================
   GOOD
========================================== */

.sasoi-judgement-display.good{

  font-size:
    13px;

  background:
    linear-gradient(
      180deg,
      rgba(50, 170, 90, 0.98),
      rgba(20, 95, 50, 0.98)
    );

}


/* ==========================================
   BAD
========================================== */

.sasoi-judgement-display.bad{

  font-size:
    12px;

  background:
    linear-gradient(
      180deg,
      rgba(230, 160, 40, 0.98),
      rgba(150, 80, 15, 0.98)
    );

}


/* ==========================================
   MISS
========================================== */

.sasoi-judgement-display.miss{

  font-size:
    12px;

  background:
    linear-gradient(
      180deg,
      rgba(200, 55, 55, 0.98),
      rgba(105, 20, 20, 0.98)
    );

}


 /* ==========================================
    HIT
 ========================================== */

.sasoi-judgement-display.hit{

  /* ★ ヒットした瞬間の金色～オレンジ */
  background:
    linear-gradient(
      180deg,
      rgba(255, 215, 85, 0.99),
      rgba(235, 155, 25, 0.99) 55%,
      rgba(170, 90, 10, 0.99)
    );

  /* ★ 金色の縁 */
  border-color:
    rgba(255, 245, 180, 0.95);

  /* ★ ヒット時の光 */
  box-shadow:
    0 2px 7px
    rgba(0,0,0,0.5),

    0 0 8px
    rgba(255,190,45,0.55),

    0 0 16px
    rgba(255,170,20,0.30),

    inset 0 1px 0
    rgba(255,255,255,0.55);

  /* ★ 文字をよりヒットらしく */
  color:
    #FFFBE8;

  text-shadow:
    0 1px 2px
    rgba(90,45,0,0.75),

    0 0 5px
    rgba(255,245,180,0.55);

}

/* ==========================================
   HIT!! 文字ブルブル
========================================== */

.sasoi-judgement-display.hit.shake{

  animation:
    sasoiHitTextShake 0.3s ease-out;

}


@keyframes sasoiHitTextShake{

  0%{

    transform:
      translateX(-50%)
      translate(0,0);

  }

  15%{

    transform:
      translateX(-50%)
      translate(-2px,1px);

  }

  30%{

    transform:
      translateX(-50%)
      translate(2px,-1px);

  }

  45%{

    transform:
      translateX(-50%)
      translate(-2px,-1px);

  }

  60%{

    transform:
      translateX(-50%)
      translate(2px,1px);

  }

  75%{

    transform:
      translateX(-50%)
      translate(-1px,0);

  }

  90%{

    transform:
      translateX(-50%)
      translate(1px,0);

  }

  100%{

    transform:
      translateX(-50%)
      translate(0,0);

  }

}

/* ==========================================
   LOST
========================================== */

.sasoi-judgement-display.lost{

  background:
    linear-gradient(
      180deg,
      rgba(130, 45, 45, 0.98),
      rgba(65, 15, 15, 0.98)
    );

}

/* ==========================================
   HIT時 釣果表示
========================================== */

.sasoi-catch-result{

  position:
    absolute;

  left:
    calc(39px + 13px);

  top:
    7px;

  transform:
    translateX(-50%);

  z-index:
    110;

  min-width:
    80px;

  height:
    21px;

  padding:
    0 9px;

  box-sizing:
    border-box;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  background:
    linear-gradient(
      180deg,
      rgba(255, 220, 100, 0.99),
      rgba(220, 135, 15, 0.99)
    );

  border:
    1px solid
    rgba(255, 245, 190, 0.95);

  border-radius:
    6px;

  box-shadow:
    0 2px 6px
    rgba(0,0,0,0.45),

    0 0 8px
    rgba(255,190,45,0.45),

    inset 0 1px 0
    rgba(255,255,255,0.55);

  color:
    #FFFBE8;

  font-size:
    13px;

  font-weight:
    900;

  letter-spacing:
    0.5px;

  line-height:
    1;

  text-align:
    center;

  white-space:
    nowrap;

  pointer-events:
    none;

  text-shadow:
    0 1px 2px
    rgba(90,45,0,0.8);


  /* =================================
     ★ 5秒待ってからフェードイン
  ================================= */

  opacity:
    0;

  animation:
    sasoiCatchResultFadeIn
    0.6s
    ease-out
    2.4s
    forwards;

}


/* ==========================================
   釣果表示 フェードイン
========================================== */

@keyframes sasoiCatchResultFadeIn{

  0%{

    opacity:
      0;

    transform:
      translateX(-50%)
      scale(0.45);

  }

  60%{

    opacity:
      1;

    transform:
      translateX(-50%)
      scale(1.08);

  }

  100%{

    opacity:
      1;

    transform:
      translateX(-50%)
      scale(1);

  }

}

/* ==========================================
   シングル!
========================================== */

.sasoi-catch-result.single{

  background:
    linear-gradient(
      180deg,
      rgba(80, 190, 110, 0.99),
      rgba(25, 110, 55, 0.99)
    );

  border-color:
    rgba(190, 255, 205, 0.95);

  box-shadow:
    0 2px 6px
    rgba(0,0,0,0.45),

    0 0 8px
    rgba(70,220,110,0.45),

    inset 0 1px 0
    rgba(255,255,255,0.55);

}


/* ==========================================
   ダブル!!
========================================== */

.sasoi-catch-result.double{

  background:
    linear-gradient(
      180deg,
      rgba(70, 150, 235, 0.99),
      rgba(25, 75, 165, 0.99)
    );

  border-color:
    rgba(190, 225, 255, 0.95);

  box-shadow:
    0 2px 6px
    rgba(0,0,0,0.45),

    0 0 8px
    rgba(70,160,255,0.50),

    inset 0 1px 0
    rgba(255,255,255,0.55);

}


/* ==========================================
   トリプル!!!
========================================== */

.sasoi-catch-result.triple{

  background:
    linear-gradient(
      180deg,
      rgba(190, 90, 235, 0.99),
      rgba(105, 35, 155, 0.99)
    );

  border-color:
    rgba(240, 205, 255, 0.98);

  box-shadow:
    0 2px 6px
    rgba(0,0,0,0.45),

    0 0 9px
    rgba(200,100,255,0.60),

    0 0 16px
    rgba(180,70,255,0.30),

    inset 0 1px 0
    rgba(255,255,255,0.60);

}

/* =================================
   譜面名
   ゲージ右上
================================= */

.sasoi-score-name{

  position:absolute;

  right:2px;

  bottom:18px;

  text-align:left;

  pointer-events:none;

  z-index:20;

  line-height:1.1;

}


/* =================================
   右上 譜面番号
================================= */

.sasoi-score-number{

  text-align:left;

  font-size:10px;

  font-family:"Yuji Boku",serif;

  color:#17252B;

  opacity:0;

}


/* =================================
   右上 譜面タイトル
================================= */

.sasoi-score-title{

  font-size:14px;

  font-family:"Yuji Boku",serif;

  font-weight:bold;

  color:#17252B;

  white-space:nowrap;

  opacity:0;

}


/* =================================
   右上
   譜面番号＋タイトル
   同時フェードイン
================================= */

/* ひと続きの白い霞。上段に番号、下段に譜面名を乗せる */
.sasoi-score-name{
  display:grid;
  grid-template-columns:max-content auto;
}
.sasoi-score-name .sasoi-score-number{
  grid-column:1;
  position:relative;
  top:-3px;
}
.sasoi-score-name .sasoi-score-title{
  grid-column:1 / -1;
  position:relative;
  top:1px;
}
.sasoi-score-name::before,
.sasoi-score-name::after{
  content:"";
  position:absolute;
  z-index:-1;
  left:-8px;
  right:-4px;
  opacity:0;
  transition:opacity 350ms ease-in-out;
}
/* 上段は番号の列だけに合わせ、文字の右に4px残す */
.sasoi-score-name::after{
  grid-column:1 / 2;
  left:-5px;
  bottom:15px;
  height:7px;
  border-radius:4px;
  background:white;
}
/* くびれは固定し、下段の左端を2px延長 */
.sasoi-score-name::before{
  bottom:-1px;
  height:25px;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Cpath fill='white' d='M27 9a5.5 4.5 0 0 0 0 9v4H13v-4a5.5 4.5 0 0 0 0-9Z'/%3E%3Cline x1='10' x2='100%25' y1='21.5' y2='21.5' transform='translate(-3.5 0)' stroke='white' stroke-width='7' stroke-linecap='round'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
}

/* 中央タイトル終了の1秒前から500msで霞を表示する */
.sasoi-game{
  --sasoi-center-title-time:6000ms;
}
.sasoi-game:has(.sasoi-score-title-animation.with-kasumi) .sasoi-score-name::before,
.sasoi-game:has(.sasoi-score-title-animation.with-kasumi) .sasoi-score-name::after{
  animation:sasoiScoreCornerFadeIn 500ms ease-in-out
    calc(var(--sasoi-center-title-time) - 1000ms) forwards;
}
.sasoi-game:has(.with-kasumi.is-paused) .sasoi-score-name::before,
.sasoi-game:has(.with-kasumi.is-paused) .sasoi-score-name::after{
  animation-play-state:paused;
}
.sasoi-score-name.is-visible::before,
.sasoi-score-name.is-visible::after{
  opacity:1;
  transition-duration:0s;
}

.sasoi-score-name.is-visible
.sasoi-score-number,

.sasoi-score-name.is-visible
.sasoi-score-title{

  animation:
    sasoiScoreCornerFadeIn
    700ms
    ease-out
    forwards;

}


/* =================================
   右上フェードイン
   一度表示したらそのまま
================================= */

@keyframes sasoiScoreCornerFadeIn{

  from{

    opacity:0;

  }

  to{

    opacity:1;

  }

}


/* =================================
   中央表示
   譜面番号
================================= */

.sasoi-score-number-animation{

  position:absolute;

  left:50%;

  top:90px;

  transform:
    translate(
      -50%,
      -50%
    );

  font-size:20px;

  font-family:"Yuji Boku",serif;

  color:#FFFFFF;

  white-space:nowrap;

  pointer-events:none;

  z-index:30;

  opacity:0;

  animation:
    sasoiScoreNumberCenterShow
    4000ms
    ease-in-out
    forwards;

}


/* =================================
   中央 譜面番号
   フェードイン
   ↓
   表示維持
   ↓
   フェードアウト
================================= */

@keyframes sasoiScoreNumberCenterShow{

  0%{

    opacity:0;

  }

  33.33%{

    opacity:1;

  }

  66.67%{

    opacity:1;

  }

  100%{

    opacity:0;

  }

}


/* =================================
   中央表示
   譜面タイトル
================================= */

.sasoi-score-title-animation{

  position:absolute;

  left:50%;

  top:90px;

  transform:
    translate(
      -50%,
      -50%
    );

  font-size:20px;

  font-family:"Yuji Boku",serif;

  color:#FFFFFF;

  white-space:nowrap;

  pointer-events:none;

  z-index:30;

  opacity:0;

  animation:
    sasoiScoreTitleCenterShow
    var(--sasoi-center-title-time)
    ease-in-out
    forwards;

}


/* =================================
   中央タイトル
   ゆっくりフェードイン
   ↓
   2秒表示
   ↓
   フェードアウト
================================= */

@keyframes sasoiScoreTitleCenterShow{

  0%{

    opacity:0;

  }

  33.33%{

    opacity:1;

  }

  66.67%{

    opacity:1;

  }

  100%{

    opacity:0;

  }

}

/* =================================
   興味ゲージ
   新規作成用ベース
================================= */

.sasoi-interest-gauge{

  position:absolute;

  top:26px;

  left:180px;

  width:180px;

  height:24px;

  overflow:visible;

  box-sizing:border-box;

  background:transparent;

  z-index:10;

}

/* =================================
   興味ゲージ数値表示
================================= */

.sasoi-gauge-values{

  position:absolute;

  right:204px;

  top:6px;

  width:82px;

  height:14px;

  display:flex;

  align-items:center;

  justify-content:flex-end;

  gap:6px;

  white-space:nowrap;

  z-index:30;

}


/* =================================
   今回の加算値
   例：+10 / +7 / +6
================================= */

.sasoi-gauge-add{

  display:inline-block;

  font-size:11px;

  font-family:"Yuji Boku",serif;

  font-weight:bold;

  opacity:0;

  transform:translateX(0);

  /* ---------------------------------
     合計値背景より前面に表示
  --------------------------------- */

  position:relative;

  z-index:2;

}


/* =================================
   加算値表示中
================================= */

.sasoi-gauge-add.show{

  animation:
    sasoiGaugeAddFade 0.75s ease-out
    forwards;

}


/* =================================
   加算値
   右へ少し大きく移動しながら消える
================================= */

@keyframes sasoiGaugeAddFade{

  0%{

    opacity:1;

    transform:
      translateX(0);

  }

  35%{

    opacity:1;

    transform:
      translateX(5px);

  }

  100%{

    opacity:0;

    transform:
      translateX(16px);

  }

}


/* =================================
   現在の合計値
   半透明背景・影付き・少し左寄せ
================================= */

.sasoi-gauge-total{

  display:flex;

  width:38px;

  height:20px;

  box-sizing:border-box;

  align-items:center;

  justify-content:flex-end;

  text-align:right;

  padding-right:4px;

  font-size:12px;

  font-family:"Yuji Boku",serif;

  font-weight:bold;

  color:#17252B;

  /* ---------------------------------
     半透明背景
     初期状態
  --------------------------------- */

  background:
    rgba(
      255,
      255,
      255,
      0.55
    );

  /* ---------------------------------
     枠線なし
  --------------------------------- */

  border:none;

  /* ---------------------------------
     角丸
  --------------------------------- */

  border-radius:5px;

  /* ---------------------------------
     文字位置
  --------------------------------- */

  line-height:22px;

  /* ---------------------------------
     ほんのり影
  --------------------------------- */

  box-shadow:
    0 1px 3px
    rgba(
      0,
      0,
      0,
      0.22
    );

  position:relative;

  top:0px;

  /* ---------------------------------
     色変化
  --------------------------------- */

  transition:
    background 0.2s ease,
    box-shadow 0.2s ease;

}

/* =================================
   合計値背景
   興味ゲージの現在色と連動
   光沢・LED風
================================= */


/* =================================
   青
================================= */

.sasoi-interest-gauge:has(
  .sasoi-gauge-normal span.gauge-on-blue
)
.sasoi-gauge-total{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.42) 0%,
      rgba(255,255,255,0.16) 22%,
      rgba(255,255,255,0.00) 48%
    ),
    #4DA6FF;

  color:#17252B;

  box-shadow:
    0 1px 4px
    rgba(
      77,
      166,
      255,
      0.50
    );

}


/* =================================
   緑
================================= */

.sasoi-interest-gauge:has(
  .sasoi-gauge-normal span.gauge-on-green
)
.sasoi-gauge-total{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.42) 0%,
      rgba(255,255,255,0.16) 22%,
      rgba(255,255,255,0.00) 48%
    ),
    #63D66B;

  color:#17252B;

  box-shadow:
    0 1px 4px
    rgba(
      99,
      214,
      107,
      0.50
    );

}


/* =================================
   黄色
================================= */

.sasoi-interest-gauge:has(
  .sasoi-gauge-normal span.gauge-on-yellow
)
.sasoi-gauge-total{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.48) 0%,
      rgba(255,255,255,0.18) 22%,
      rgba(255,255,255,0.00) 48%
    ),
    #FFE45C;

  color:#17252B;

  box-shadow:
    0 1px 4px
    rgba(
      255,
      228,
      92,
      0.55
    );

}


/* =================================
   オレンジ
================================= */

.sasoi-interest-gauge:has(
  .sasoi-gauge-high span.gauge-on-orange
)
.sasoi-gauge-total{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.46) 0%,
      rgba(255,255,255,0.17) 22%,
      rgba(255,255,255,0.00) 48%
    ),
    #FF9D3D;

  color:#17252B;

  box-shadow:
    0 1px 4px
    rgba(
      255,
      157,
      61,
      0.55
    );

}


/* =================================
   赤
   白文字
================================= */

.sasoi-interest-gauge:has(
  .sasoi-gauge-high span.gauge-on-red
)
.sasoi-gauge-total{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.50) 0%,
      rgba(255,255,255,0.18) 22%,
      rgba(255,255,255,0.00) 48%
    ),
    #FF4D4D;

  color:#FFFFFF;

  box-shadow:
    0 1px 5px
    rgba(
      255,
      77,
      77,
      0.65
    );

}


/* =================================
ハイスコア
左上にHIGH
その下に数字
================================= */

.sasoi-gauge-highscore{

display:
flex;

flex-direction:
column;

align-items:
stretch;

justify-content:
center;

width:
38px;

height:
22px;

box-sizing:
border-box;

padding:
0;

font-family:
"Yuji Boku",
serif;

font-weight:
bold;

color:
#17252B;

white-space:
nowrap;

position:
absolute;

right:
0;

bottom:
18px;

transform:
translateX(2px);

opacity:
0.75;

pointer-events:
auto;

z-index:
100;

}

/* =================================
HIGH
================================= */

.sasoi-gauge-highscore-label{

display:
block;

width:
100%;

font-size:
10px;

line-height:
10px;

height:
10px;

font-weight:
bold;

text-align:
left;

}

/* =================================
ハイスコア数字
================================= */

.sasoi-gauge-highscore-number{

display:
block;

width:
100%;

font-size:
10px;

line-height:
11px;

font-weight:
bold;

text-align:
right;

padding-right:
7px;

box-sizing:
border-box;

position:
relative;

top:
-1px;

}




/* =================================
   通常メモリ
   8px × 12px
   12個
   右端から左へ並べる
================================= */

.sasoi-gauge-normal{

  position:absolute;

  right:0;

  bottom:1px;

  display:flex;

  flex-direction:row-reverse;

  gap:2px;

  align-items:flex-end;

}


/* =================================
   通常メモリ本体
================================= */

.sasoi-gauge-normal span{

  width:8px;

  height:12px;

  flex:none;

  box-sizing:border-box;

  background:
    linear-gradient(to bottom, #ffffff12, #ffffff38 12%, #ffffff0a 36%, transparent 65%, #0006)
    #0c0b0b;

  border-radius:1px;

  clip-path:polygon(
    0 0,
    88% 0,
    100% 100%,
    12% 100%
  );

  transition:
    background 0.15s ease;

}



/* =================================
   高さ16pxメモリ
   8px × 16px
   8個
   通常メモリの左側
================================= */

.sasoi-gauge-high{

  position:absolute;

  right:120px;

  bottom:1px;

  display:flex;

  flex-direction:row-reverse;

  gap:2px;

  align-items:flex-end;

}


/* =================================
   高さ16pxメモリ本体
================================= */

.sasoi-gauge-high span{

  width:8px;

  height:16px;

  flex:none;

  box-sizing:border-box;

  background:
    linear-gradient(to bottom, #ffffff12, #ffffff38 12%, #ffffff0a 36%, transparent 65%, #0006)
    #0c0b0b;

  border-radius:1px;

  clip-path:polygon(
    0 0,
    88% 0,
    100% 100%,
    12% 100%
  );

  transition:
    background 0.15s ease;

}

/* =================================
   赤ゲージ用
   最後の4メモリだけ高さをアップ
================================= */

.sasoi-gauge-high span:nth-child(n+5){

  height:20px;

}


/* =================================
   メモリON色
   右 → 左
================================= */


/* 青 */

.sasoi-gauge-normal span.gauge-on-blue{

  background:#3B82F6;

}


/* 緑 */

.sasoi-gauge-normal span.gauge-on-green{

  background:#4CAF50;

}


/* 黄色 */

.sasoi-gauge-normal span.gauge-on-yellow{

  background:#FFD54A;

}


/* オレンジ */

.sasoi-gauge-high span.gauge-on-orange{

  background:#FF9800;

}


/* 赤 */

.sasoi-gauge-high span.gauge-on-red{

  background:#F44336;

}


/* =================================
   メモリ ON
================================= */

.sasoi-memory.active .sasoi-memory-fill{

  opacity:1;

}

/* =================================
   ゲージ ON メモリ
   LED発光＋内部ハイライト
================================= */

.sasoi-gauge-normal span.gauge-on-blue{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.32) 0%,
      rgba(255,255,255,0.48) 12%,
      transparent 42%,
      transparent 66%,
      rgba(35,12,0,0.23) 100%
    ),
    #4DA6FF;

  filter:
    drop-shadow(
      0 0 2px
      rgba(77,166,255,0.65)
    );

}


.sasoi-gauge-normal span.gauge-on-green{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.32) 0%,
      rgba(255,255,255,0.48) 12%,
      transparent 42%,
      transparent 66%,
      rgba(35,12,0,0.23) 100%
    ),
    #63D66B;

  filter:
    drop-shadow(
      0 0 2px
      rgba(99,214,107,0.65)
    );

}


.sasoi-gauge-normal span.gauge-on-yellow{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.34) 0%,
      rgba(255,255,255,0.48) 12%,
      transparent 42%,
      transparent 66%,
      rgba(35,12,0,0.23) 100%
    ),
    #FFE45C;

  filter:
    drop-shadow(
      0 0 2px
      rgba(255,228,92,0.7)
    );

}


.sasoi-gauge-high span.gauge-on-orange{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.34) 0%,
      rgba(255,255,255,0.48) 12%,
      transparent 42%,
      transparent 66%,
      rgba(35,12,0,0.23) 100%
    ),
    #FF9D3D;

  filter:
    drop-shadow(
      0 0 2px
      rgba(255,157,61,0.75)
    );

}


.sasoi-gauge-high span.gauge-on-red{

  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0.36) 0%,
      rgba(255,255,255,0.48) 12%,
      transparent 42%,
      transparent 66%,
      rgba(35,12,0,0.23) 100%
    ),
    #FF4D4D;

  filter:
    drop-shadow(
      0 0 2px
      rgba(255,77,77,0.8)
    );

}

/* =================================
譜面進行表示
誘技
001/003
================================= */

#sasoiChartProgress{

position:
absolute;

left:
-8px;

bottom:
22px;

z-index:
10;

display:
none;

flex-direction:
column;

align-items:
stretch;

justify-content:
center;

width:
38px;

height:
22px;

box-sizing:
border-box;

padding:
0;

font-family:
"Yuji Boku",
serif;

font-weight:
bold;

color:
#17252B;

white-space:
nowrap;

opacity:
0.75;

pointer-events:
none;

}

/* =================================
譜面種別
誘技
================================= */

#sasoiChartProgressLabel{

display:
block;

width:
100%;

font-size:
10px;

line-height:
7px;

height:
7px;

font-weight:
bold;

text-align:
left;

}

/* =================================
譜面進行数字
001/003
================================= */

#sasoiChartProgressNumber{

display:
block;

width:
100%;

font-size:
8px;

line-height:
12px;

height:
12px;

font-weight:
bold;

text-align:
right;

padding-right:
7px;

box-sizing:
border-box;

position:
relative;

top:
1px;

font-variant-numeric:
tabular-nums;

}

/* =================================
現在 / 全体
================================= */

#sasoiChartProgressCurrent,
#sasoiChartProgressTotal{

font-size:
10px;

line-height:
11px;

font-weight:
bold;

font-variant-numeric:
tabular-nums;

}


/* =================================
   興味ゲージ 魚アイコン
   メモリ中央配置
================================= */

.sasoi-gauge-fish{

  position:absolute;

  left:0;

  top:0;

  /* ---------------------------------
     魚の大きさ
  --------------------------------- */

  width:18px;

  height:18px;

  display:block;

  pointer-events:none;

  user-select:none;

  z-index:50;

  /* ---------------------------------
     魚自身の中心を
     メモリ中央へ合わせる
  --------------------------------- */

  transform:
    translate(
      -5%,
      -50%
    );

  /* ---------------------------------
     メモリからメモリへ移動
  --------------------------------- */

  transition:
    left 0.60s ease-out,
    top 0.60s ease-out;

}


/* =================================
   ワカサギ画像
================================= */

.sasoi-gauge-fish img{

  display:block;

  width:100%;

  height:100%;

  object-fit:contain;

  transform:scaleY(1.5);

  transform-origin:center;

  pointer-events:none;

  user-select:none;

}




/* =================================
   累計釣果ケース
================================= */

.sasoi-total-catch-display{

  position:
    absolute;

  left:
    35%;

  bottom:
    35px;

  transform:
    translateX(-50%);

  width:
    86px;

  height:
    28px;

  box-sizing:
    border-box;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    2px;

  /* ---------------------------------
     水を張ったような内部
  --------------------------------- */

  background:
    linear-gradient(
      180deg,
      #d9f7ff 0%,
      #b9e8f2 45%,
      #9bd3df 100%
    );

  /* ---------------------------------
     ケースの縁
  --------------------------------- */

  border:
    1px solid
    rgba(255,255,255,0.65);

  border-radius:
    9px;

  /* ---------------------------------
     外側の影＋
     上から水面へ落ち込む凹み影
  --------------------------------- */

  box-shadow:

    /* 外側 */
    0 2px 4px
    rgba(0,0,0,0.35),

    /* 上端から内側へ入る影 */
    inset 0 5px 5px
    rgba(55,105,120,0.32),

    /* 下側の水の明るさ */
    inset 0 -2px 2px
    rgba(255,255,255,0.28),

    /* 左右の内側 */
    inset 2px 0 3px
    rgba(255,255,255,0.18),

    inset -2px 0 3px
    rgba(70,120,135,0.12);

  color:
    #ffffff;

  font-family:
    "Yuji Boku",
    serif;

  pointer-events:
    none;


}


/* =================================
   釣果数
================================= */

.sasoi-total-catch-count{

  min-width:
    22px;

  text-align:
    right;

  font-size:
    16px;

  font-weight:
    900;

  line-height:
    1;

  color:
    #26343a;

  text-shadow:
    0 1px 1px
    rgba(255,255,255,0.65);

  position:
    relative;

  left:
    16px;

}


/* =================================
   匹
================================= */

.sasoi-total-catch-unit{

  font-size:
    8px;

  font-weight:
    900;

  line-height:
    1;

  color:
    #26343a;

  text-shadow:
    0 1px 1px
    rgba(255,255,255,0.55);

  position:
    relative;

  top:
    4px;

  left:
    16px;

}

/* =================================
   ワカサギ外し
   ケース左上から内側へ
================================= */

.sasoi-wakasagi-hazushi{

  position:
    absolute;

  left:
    8px;

  top:
    -5px;

  width:
    18px;

  height:
    22px;

  z-index:
    5;

  pointer-events:
    none;

}


/* =================================
   ワカサギ外し
   根元
================================= */

.sasoi-wakasagi-hazushi-base{

  position:
    absolute;

  left:
    0;

  top:
    0;

  width:
    16px;

  height:
    5px;

  background:
    linear-gradient(
      180deg,
      #4a4f52,
      #1f2325
    );

  border:
    1px solid
    rgba(20,25,28,0.9);

  border-radius:
    2px;

  box-shadow:
    0 1px 2px
    rgba(0,0,0,0.5);

}


/* =================================
   ワカサギ外し
   下方向へ伸びる3本アーム
================================= */

.sasoi-wakasagi-hazushi-arm{

  position:
    absolute;

  left:
    1px;

  top:
    3px;

  width:
    4px;

  height:
    19px;

  background:
    linear-gradient(
      90deg,
      #707a7f,
      #e8edef,
      #788287
    );

  border-radius:
    2px;

  box-shadow:
    1px 1px 2px
    rgba(0,0,0,0.4);

}


/* =================================
   2本目
================================= */

.sasoi-wakasagi-hazushi-arm::before{

  content:
    "";

  position:
    absolute;

  left:
    5px;

  top:
    0;

  width:
    4px;

  height:
    19px;

  background:
    linear-gradient(
      90deg,
      #707a7f,
      #e8edef,
      #788287
    );

  border-radius:
    2px;

  box-shadow:
    1px 1px 2px
    rgba(0,0,0,0.4);

}


/* =================================
   3本目
================================= */

.sasoi-wakasagi-hazushi-arm::after{

  content:
    "";

  position:
    absolute;

  left:
    11px;

  top:
    0;

  width:
    4px;

  height:
    19px;

  background:
    linear-gradient(
      90deg,
      #707a7f,
      #e8edef,
      #788287
    );

  border-radius:
    2px;

  box-shadow:
    1px 1px 2px
    rgba(0,0,0,0.4);

}

/* =================================
   釣果ケース内
   ワカサギ投入アニメーション
================================= */

.sasoi-catch-fish{

  position:
    absolute;

  width:
    28px;

  height:
    auto;

  left:
    50%;

  top:
    -22px;

  transform:
    translateX(-50%)
    rotate(-20deg);

  z-index:
    5;

  pointer-events:
    none;

  filter:
    drop-shadow(
      1px 2px 2px
      rgba(0,0,0,0.35)
    );

  animation:
    sasoiFishPichipichi
    900ms
    ease-out
    forwards;

}


/* =================================
   ワカサギ
   頭をほぼ固定して
   尻尾を手前・奥へピチピチ
================================= */

@keyframes sasoiFishPichipichi{

  0%{

    top:
      -24px;

    transform:
      translateX(-50%)
      rotate(0deg)
      scaleX(1);

    opacity:
      0;

  }


  8%{

    opacity:
      1;

  }


  /* -----------------------------
     着水直前
  ----------------------------- */

  15%{

    top:
      -4px;

    transform:
      translateX(-50%)
      rotate(4deg)
      scaleX(1.02);

  }


  21%{

    top:
      0;

    transform:
      translateX(-50%)
      rotate(-5deg)
      scaleX(0.98);

  }


  /* -----------------------------
     ピチピチ
  ----------------------------- */

  27%{

    top:
      1px;

    transform:
      translateX(-50%)
      rotate(6deg)
      scaleX(1.03);

  }


  33%{

    top:
      2px;

    transform:
      translateX(-50%)
      rotate(-6deg)
      scaleX(0.97);

  }


  39%{

    top:
      3px;

    transform:
      translateX(-50%)
      rotate(5deg)
      scaleX(1.03);

  }


  45%{

    top:
      4px;

    transform:
      translateX(-50%)
      rotate(-5deg)
      scaleX(0.98);

  }


  51%{

    top:
      5px;

    transform:
      translateX(-50%)
      rotate(4deg)
      scaleX(1.02);

  }


  57%{

    top:
      6px;

    transform:
      translateX(-50%)
      rotate(-4deg)
      scaleX(0.98);

  }


  63%{

    top:
      7px;

    transform:
      translateX(-50%)
      rotate(3deg)
      scaleX(1.02);

  }


  70%{

    top:
      8px;

    transform:
      translateX(-50%)
      rotate(-3deg)
      scaleX(0.99);

  }


  77%{

    top:
      9px;

    transform:
      translateX(-50%)
      rotate(2deg)
      scaleX(1.01);

  }


  /* -----------------------------
     徐々に落ち着く
  ----------------------------- */

  84%{

    top:
      11px;

    transform:
      translateX(-50%)
      rotate(-2deg)
      scaleX(1);

  }


  91%{

    top:
      13px;

    transform:
      translateX(-50%)
      rotate(1deg)
      scaleX(1);

  }


  96%{

    top:
      14px;

    transform:
      translateX(-50%)
      rotate(-1deg)
      scaleX(1);

  }


  100%{

    top:
      15px;

    transform:
      translateX(-50%)
      rotate(0deg)
      scaleX(1);

    opacity:
      1;

  }

}


/* =================================
   頭側を支点にする
   → 右側（尻尾）が大きく動く
================================= */

.sasoi-catch-fish{

  transform-origin:
    10% 50%;

}


/* =================================
   頭側を支点にする
   → 尻尾側が大きく動く
================================= */

.sasoi-catch-fish{

  transform-origin:
    15% 50%;

}

/* =================================
釣果ハイスコアケース
================================= */

.sasoi-catch-highscore-display{

position:
absolute;

left:
calc(35% + 46px);

bottom:
35px;

width:
74px;

height:
28px;

box-sizing:
border-box;

display:
grid;

grid-template-columns:
1fr auto;

grid-template-rows:
10px 1fr;

align-items:
center;

justify-items:
center;

/* ---------------------------------
ハイスコア専用・ワインレッドの水
--------------------------------- */

background:
linear-gradient(
180deg,
#e8b0bc 0%,
#b9576d 45%,
#8f3049 100%
);

/* ---------------------------------
ケースの縁
--------------------------------- */

border:
1px solid
rgba(255,255,255,0.72);

border-radius:
9px;

/* ---------------------------------
外側の影＋
上から水面へ落ち込む凹み影
--------------------------------- */

box-shadow:

/* 外側 */
0 2px 4px
rgba(0,0,0,0.35),

/* 上端から内側へ入る影 */
inset 0 5px 5px
rgba(70,10,25,0.38),

/* 下側の水の明るさ */
inset 0 -2px 2px
rgba(255,255,255,0.28),

/* 左右の内側 */
inset 2px 0 3px
rgba(255,255,255,0.18),

inset -2px 0 3px
rgba(70,10,25,0.18);

color:
#fff4f6;

font-family:
"Yuji Boku",
serif;

pointer-events:
auto;

z-index:
20;

}



/* =================================
   HIGH
================================= */

.sasoi-catch-highscore-label{

  grid-column:
    1 / 3;

  grid-row:
    1;

  font-size:
    7px;

  font-weight:
    500;

  line-height:
    1;

  align-self:
    center;

  position:
    relative;

  left:
    -15px;

}


/* =================================
   ハイスコア数字
================================= */

.sasoi-catch-highscore-count{

  grid-column:
    1;

  grid-row:
    2;

  font-size:
    14px;

  font-weight:
    500;

  line-height:
    1;

  text-align:
    right;

  justify-self:
    end;

  position:
    relative;

  left:
    -11px;

  top:
    -4px;

  text-shadow:
    0 1px 1px
    rgba(255,255,255,0.55);

}


/* =================================
   匹
================================= */

.sasoi-catch-highscore-unit{

  grid-column:
    2;

  grid-row:
    2;

  font-size:
    7px;

  font-weight:
    500;

  line-height:
    1;

  align-self:
    center;

  justify-self:
    start;

  position:
    relative;

  left:
    -11px;

  margin-left:
    2px;

  text-shadow:
    0 1px 1px
    rgba(255,255,255,0.55);

}


/* =================================
   譜面選択へ戻る確認モーダル
   ゲーム画面内だけを覆う
================================= */

.sasoi-back-confirm-modal{

  position:absolute;

  top:0px;

  left:0;

  width:100%;

  height:190px;

  display:none;

  align-items:center;

  justify-content:center;

  background:
    rgba(
      20,
      30,
      28,
      0.42
    );

  z-index:10000;

}


/* =================================
   モーダル本体
================================= */

.sasoi-back-confirm-panel{

  width:240px;

  box-sizing:border-box;

  padding:
    15px
    14px
    13px;

  border-radius:12px;

  background:

    linear-gradient(
      to bottom,

      rgba(255,255,255,0.98) 0%,

      rgba(244,240,225,0.96) 100%
    );

  border:
    1px solid
    rgba(255,255,255,0.95);

  box-shadow:

    0 3px 14px
    rgba(
      20,
      40,
      35,
      0.30
    );

  text-align:center;

  font-family:
    "Yuji Boku",
    serif;

}


/* =================================
   タイトル
================================= */

.sasoi-back-confirm-title{

  font-size:15px;

  font-weight:bold;

  color:#294C60;

  margin-bottom:7px;

}


/* =================================
   説明
================================= */

.sasoi-back-confirm-message{

  font-size:11px;

  line-height:1.5;

  color:#17252B;

  margin-bottom:12px;

}


/* =================================
   ボタンエリア
================================= */

.sasoi-back-confirm-buttons{

  display:flex;

  justify-content:center;

  gap:8px;

}


/* =================================
   ボタン共通
================================= */

.sasoi-back-confirm-button{

  width:82px;

  height:30px;

  padding:0;

  border:none;

  border-radius:15px;

  font-family:
    "Yuji Boku",
    serif;

  font-size:12px;

  font-weight:bold;

  cursor:pointer;

}


/* =================================
   続ける
================================= */

.sasoi-back-confirm-button.cancel{

  background:#E8E4D8;

  color:#294C60;

  box-shadow:
    0 1px 3px
    rgba(
      20,
      55,
      50,
      0.16
    );

}


/* =================================
   戻る
================================= */

.sasoi-back-confirm-button.ok{

  background:#294C60;

  color:#FFFFFF;

  box-shadow:
    0 1px 3px
    rgba(
      20,
      55,
      50,
      0.22
    );

}


/* =================================
   押したとき
================================= */

.sasoi-back-confirm-button:active{

  transform:
    scale(0.94);

}

/* =================================
   ハイスコアリセット確認モーダル
   ゲーム画面内だけを覆う
================================= */

.sasoi-highscore-reset-modal{

  position:absolute;

  top:0px;

  left:0;

  width:100%;

  height:190px;

  display:none;

  align-items:center;

  justify-content:center;

  background:
    rgba(
      20,
      30,
      28,
      0.42
    );

  z-index:10000;

}


/* =================================
   モーダル本体
================================= */

.sasoi-highscore-reset-panel{

  width:240px;

  box-sizing:border-box;

  padding:
    15px
    14px
    13px;

  border-radius:12px;

  background:

    linear-gradient(
      to bottom,

      rgba(255,255,255,0.98) 0%,

      rgba(244,240,225,0.96) 100%
    );

  border:
    1px solid
    rgba(255,255,255,0.95);

  box-shadow:

    0 3px 14px
    rgba(
      20,
      40,
      35,
      0.30
    );

  text-align:center;

  font-family:
    "Yuji Boku",
    serif;

}


/* =================================
   タイトル
================================= */

.sasoi-highscore-reset-title{

  font-size:15px;

  font-weight:bold;

  color:#294C60;

  margin-bottom:7px;

}


/* =================================
   説明
================================= */

.sasoi-highscore-reset-message{

  font-size:11px;

  line-height:1.5;

  color:#17252B;

  margin-bottom:12px;

}


/* =================================
   ボタンエリア
================================= */

.sasoi-highscore-reset-buttons{

  display:flex;

  justify-content:center;

  gap:8px;

}


/* =================================
   ボタン共通
================================= */

.sasoi-highscore-reset-button{

  width:82px;

  height:30px;

  padding:0;

  border:none;

  border-radius:15px;

  font-family:
    "Yuji Boku",
    serif;

  font-size:12px;

  font-weight:bold;

  cursor:pointer;

}


/* =================================
   続ける
================================= */

.sasoi-highscore-reset-button.cancel{

  background:#E8E4D8;

  color:#294C60;

  box-shadow:
    0 1px 3px
    rgba(
      20,
      55,
      50,
      0.16
    );

}


/* =================================
   リセット
================================= */

.sasoi-highscore-reset-button.ok{

  background:#294C60;

  color:#FFFFFF;

  box-shadow:
    0 1px 3px
    rgba(
      20,
      55,
      50,
      0.22
    );

}

.sasoi-highscore-reset-button.sasoi-debug-reset-confirm-button{

  background:
    linear-gradient(
      to bottom,
      #e85a5a 0%,
      #c93636 55%,
      #a92323 100%
    );

  color:#FFFFFF;

}


/* =================================
   押したとき
================================= */

.sasoi-highscore-reset-button:active{

  transform:
    scale(0.94);

}


/* =================================
釣果HIGH
リセット確認モーダル
================================= */

.sasoi-catch-highscore-reset-modal{

display:none;

position:fixed;

inset:0;

width:100%;

height:100%;

background:
rgba(0,0,0,0.45);

align-items:center;

justify-content:center;

z-index:1000;

}

/* =================================
モーダル本体
================================= */

.sasoi-catch-highscore-reset-panel{

width:250px;

box-sizing:border-box;

padding:
18px
16px
15px;

background:
linear-gradient(
to bottom,
#fff8f5 0%,
#f5e8e3 100%
);

border:
1px solid
rgba(255,255,255,0.85);

border-radius:12px;

box-shadow:


0 5px 15px
rgba(0,0,0,0.35),

inset
0 1px 1px
rgba(255,255,255,0.8);


}

/* =================================
タイトル
================================= */

.sasoi-catch-highscore-reset-title{

text-align:center;

font-family:
"Yuji Boku",
serif;

font-size:16px;

font-weight:bold;

color:#4a1717;

margin-bottom:10px;

}

/* =================================
説明
================================= */

.sasoi-catch-highscore-reset-message{

text-align:center;

font-family:
"Yuji Boku",
serif;

font-size:12px;

color:#4a3834;

line-height:1.5;

margin-bottom:15px;

}

/* =================================
ボタン
================================= */

.sasoi-catch-highscore-reset-buttons{

display:flex;

justify-content:center;

gap:10px;

}

/* =================================
共通ボタン
================================= */

.sasoi-catch-highscore-reset-button{

width:90px;

height:34px;

border:none;

border-radius:8px;

font-family:
"Yuji Boku",
serif;

font-size:12px;

font-weight:bold;

cursor:pointer;

box-sizing:border-box;

}

/* =================================
続ける
================================= */

.sasoi-catch-highscore-reset-button.cancel{

background:
#d8d8d8;

color:#333;

box-shadow:


inset
0 1px 1px
rgba(255,255,255,0.7),

0 2px 3px
rgba(0,0,0,0.2);


}

/* =================================
リセット
================================= */

.sasoi-catch-highscore-reset-button.ok{

background:
linear-gradient(
to bottom,
#b83b3b 0%,
#7d1717 100%
);

color:white;

box-shadow:


inset
0 1px 1px
rgba(255,255,255,0.25),

0 2px 3px
rgba(0,0,0,0.3);


}

/* =================================
押下時
================================= */

.sasoi-catch-highscore-reset-button:active{

transform:
translateY(1px);

}


/* =================================
誘いの名人 一時停止ボタン
================================= */

#sasoiPauseBtn{
    position:absolute;
    top:80px;
    left:50%;
    transform:translate(-50%, -50%);
    z-index:100;
    width:44px;
    height:44px;
    padding:0;
    border:2px solid rgba(255,255,255,0.7);
    border-radius:50%;
    background:rgba(255,255,255,0.18);
    color:#ffffff;
    font-size:20px;
    font-weight:bold;
    cursor:pointer;
    display:none;
    align-items:center;
    justify-content:center;

    -webkit-tap-highlight-color:transparent;
    outline:none;
}

/* =================================
一時停止中表示
================================= */

#sasoiPauseDisplay{

position:absolute;

left:50%;

top:47%;

transform:
translate(-50%, -50%);

z-index:99;

display:flex;

align-items:center;

justify-content:center;

width:110px;

height:80px;

pointer-events:auto;

background:transparent;

}

/* =================================
ゲーム終了時の誘技解放表示
※ ゲーム画面のレイアウトから独立
================================= */

.sasoi-unlock-message{

position:fixed;

left:50%;

top:122px;

transform:
translate(
-50%,
-50%
);

font-size:22px;

font-family:"Yuji Boku",serif;

color:#FFFFFF;

white-space:nowrap;

pointer-events:none;

z-index:9999;

opacity:0;

}

.sasoi-unlock-message.show{

animation:
sasoiUnlockMessageShow
2500ms
ease-in-out
forwards;

}

/* 釣り穴とメニューのタイトル枠で同じ解放通知を使う */
.sasoi-unlock-message.show.is-release{
  color:#ffde78;
  font-size:20px;
  line-height:1.4;
  text-shadow:0 1px 2px #382008, 0 0 4px #382008;
  animation-duration:3s;
}
.sasoi-panel:has(.sasoi-menu-release) .sasoi-title{visibility:hidden}
.sasoi-panel .sasoi-menu-release{
  position:absolute;
  padding:2px 12px;
  background:#163d39;
  border-radius:6px;
}
@media (prefers-reduced-motion:no-preference){
  .sasoi-unlock-message.show.is-release{
    animation:sasoiUnlockMessageShow 3s ease-in-out forwards,
              sasoiGoldReveal 3s ease-out forwards;
    background-image:linear-gradient(110deg,#ffda65 40%,#fff 50%,#ffda65 60%);
    background-size:300% 100%;
    background-clip:text;
    color:transparent;
    text-shadow:none;
    filter:drop-shadow(0 1px 1px #382008);
  }
  .sasoi-panel .sasoi-menu-release.is-release{
    background-image:linear-gradient(110deg,#ffda65 40%,#fff 50%,#ffda65 60%),linear-gradient(#163d39,#163d39);
    background-clip:text,padding-box;
  }
}
@keyframes sasoiGoldReveal{
  0%{transform:translate(-50%,-50%) scale(1.06);background-position:100% 0}
  18%{transform:translate(-50%,-50%);background-position:100% 0}
  50%,100%{background-position:0 0}
}
@keyframes sasoiUnlockMessageShow{

0%{

opacity:0;

}

20%{

opacity:1;

}

70%{

opacity:1;

}

100%{

opacity:0;

}

}


/* =================================
誘技メニュー用ロック表示
※ 譜面選択メニューと同じ大きさ
※ 譜面選択の上に暗い膜を重ねる
================================= */

.sasoi-menu-unlock-message{

/* 選択欄の1pxの枠線まで覆う */
position:absolute;
inset:-1px;

margin:0;

padding:
0 42px 0 20px;

box-sizing:border-box;

display:flex;

align-items:center;

justify-content:center;

border-radius:inherit;

/* =================================
◎ 譜面選択と同じ位置で
上から重ねる
================================= */

z-index:30;

/* =================================
◎ ロック中だけ表示
================================= */

opacity:0;

/* =================================
◎ 暗いオーバーレイ


 譜面選択の白背景が
 下から透けて見える。


================================= */

background:
rgba(
0,
0,
0,
0.48
);

/* =================================
◎ 枠も暗くする
================================= */

border:
1px solid
rgba(
0,
0,
0,
0.18
);

/* =================================
◎ 譜面選択の影に合わせて
違和感をなくす
================================= */

box-shadow:
inset 0 1px 0
rgba(
255,
255,
255,
0.08
);

/* =================================
◎ 文字設定
================================= */

font-size:22px;

font-family:
"Yuji Boku",
serif;

color:
#FFFFFF;

white-space:nowrap;

pointer-events:none;

}

/* =================================
◎ ロックメッセージ表示中
================================= */

.sasoi-menu-unlock-message.show{

animation:
sasoiMenuUnlockMessageShow
5000ms
ease-in-out
forwards;

}

/* =================================
◎ 表示アニメーション
================================= */

@keyframes sasoiMenuUnlockMessageShow{

0%{


opacity:0;


}

20%{


opacity:1;


}

70%{


opacity:1;


}

100%{


opacity:0;


}

}




/* ==========================================
誘技デバッグ用
全履歴リセットボタン
※ 他のレイアウトに影響させない
========================================== */

.sasoi-debug-unlock-reset-btn{

position:fixed;

right:20px;

width:100px;

height:20px;

bottom:-6px;

z-index:9999;

padding:2px 6px;

font-family:"Yuji Boku",serif;

font-size:10px;

font-weight:bold;

line-height:1.0;

color:#fff;

background:linear-gradient(
to bottom,
#e85a5a 0%,
#c93636 55%,
#a92323 100%
);

border:2px solid #8f1c1c;

border-radius:7px;

box-shadow:
0 3px 0 #711515,
0 5px 8px rgba(0,0,0,0.28);

text-shadow:
0 1px 1px rgba(0,0,0,0.35);

cursor:pointer;

box-sizing:border-box;

transition:
transform .08s ease,
box-shadow .08s ease;

/* =================================
◎ 通常は完全に非表示
================================= */

display:none;

}

/* =================================
◎ マウスを乗せたとき
================================= */

.sasoi-debug-unlock-reset-btn:hover{

background:linear-gradient(
to bottom,
#f06a6a 0%,
#d94343 55%,
#b72b2b 100%
);

box-shadow:
0 3px 0 #711515,
0 6px 10px rgba(0,0,0,0.32);

}

/* =================================
◎ 押している間
================================= */

.sasoi-debug-unlock-reset-btn:active{

transform:translateY(3px);

box-shadow:
0 0 0 #711515,
0 2px 4px rgba(0,0,0,0.22);

}

/* =================================
隠しコマンド解除後
================================= */

.sasoi-debug-unlock-reset-btn.show{

display:block;

}




/* =================================
誘技クリア印
ゲーム終了時表示
※ 誘技解放表示とは別管理
================================= */

.sasoi-clear-stamp{

position:fixed;

left:50%;

top:122px;

transform:
translate(
-50%,
-50%
)
rotate(-8deg)
scale(0.35);

width:210px;

height:60px;

box-sizing:border-box;

display:flex;

align-items:center;

justify-content:center;

border:
5px solid
rgba(
210,
55,
45,
0.95
);

border-radius:10px;

color:
rgba(
210,
55,
45,
0.95
);

font-size:30px;

font-family:
"Yuji Boku",
serif;

font-weight:700;

letter-spacing:4px;

white-space:nowrap;

pointer-events:none;

z-index:9999;

opacity:0;

text-shadow:
1px 1px 0
rgba(
210,
55,
45,
0.18
);

/* =================================
◎ 朱肉の強いムラ・かすれ
文字と枠の色が部分的に抜ける
================================= */

-webkit-mask-image:
radial-gradient(
ellipse 18px 5px at 8% 22%,
transparent 0%,
transparent 35%,
rgba(0,0,0,0.25) 55%,
black 78%
),
radial-gradient(
ellipse 24px 6px at 24% 70%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.18) 52%,
black 78%
),
radial-gradient(
ellipse 16px 7px at 39% 28%,
transparent 0%,
transparent 32%,
rgba(0,0,0,0.2) 55%,
black 80%
),
radial-gradient(
ellipse 28px 5px at 53% 78%,
transparent 0%,
transparent 28%,
rgba(0,0,0,0.2) 52%,
black 80%
),
radial-gradient(
ellipse 20px 7px at 67% 24%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.15) 52%,
black 78%
),
radial-gradient(
ellipse 30px 6px at 79% 66%,
transparent 0%,
transparent 28%,
rgba(0,0,0,0.2) 50%,
black 78%
),
radial-gradient(
ellipse 18px 5px at 92% 38%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.18) 52%,
black 78%
),
linear-gradient(
black,
black
);

mask-image:
radial-gradient(
ellipse 18px 5px at 8% 22%,
transparent 0%,
transparent 35%,
rgba(0,0,0,0.25) 55%,
black 78%
),
radial-gradient(
ellipse 24px 6px at 24% 70%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.18) 52%,
black 78%
),
radial-gradient(
ellipse 16px 7px at 39% 28%,
transparent 0%,
transparent 32%,
rgba(0,0,0,0.2) 55%,
black 80%
),
radial-gradient(
ellipse 28px 5px at 53% 78%,
transparent 0%,
transparent 28%,
rgba(0,0,0,0.2) 52%,
black 80%
),
radial-gradient(
ellipse 20px 7px at 67% 24%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.15) 52%,
black 78%
),
radial-gradient(
ellipse 30px 6px at 79% 66%,
transparent 0%,
transparent 28%,
rgba(0,0,0,0.2) 50%,
black 78%
),
radial-gradient(
ellipse 18px 5px at 92% 38%,
transparent 0%,
transparent 30%,
rgba(0,0,0,0.18) 52%,
black 78%
),
linear-gradient(
black,
black
);

}

/* 横判本体と印影の中心・傾きは共通。印影は接地後に残す。 */
.sasoi-clear-stamp.show{
  opacity:1;
  transform:translate(-50%,-50%) rotate(-8deg);
}
.sasoi-stamp-tool{
  position:fixed;
  left:50%;
  top:122px;
  width:210px;
  height:60px;
  transform:translate(-50%,-50%) rotate(-8deg);
  perspective:1000px;
  pointer-events:none;
  z-index:10000;
}
.sasoi-stamp-block{
  position:absolute;
  inset:0;
  transform-origin:100% 50% 0;
  transform-style:preserve-3d;
  border-radius:8px;
  background:#90241a;
}
.sasoi-stamp-side,.sasoi-stamp-wood{
  position:absolute;
  inset:0;
  border-radius:8px;
  box-shadow:inset 0 0 1px #2c1209;
}
.sasoi-stamp-wood{
  transform:translateZ(9px);
  border:1px solid #45200f;
  background:
    repeating-linear-gradient(3deg,#ffe9ac0a 0 1px,transparent 1px 4px),
    repeating-radial-gradient(ellipse 190px 12px at 24% 62%,#49170022 0 1px,transparent 2px 5px),
    linear-gradient(170deg,#bf753c,#8b4923 40%,#5d2915 87%,#73381c);
  box-shadow:inset 0 2px 2px #ffdb9d85,inset 0 -2px 1px #401a08;
}
.sasoi-stamp-wood::before{
  content:"";
  position:absolute;
  inset:6px;
  border:1px solid #d79b57;
  border-radius:4px;
  box-shadow:0 1px #321607;
}
.sasoi-stamp-wood::after{
  content:"";
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-47%,-44%);
  width:62px;
  height:58px;
  background:radial-gradient(ellipse,#1f0901c9,transparent 70%);
}
.sasoi-stamp-ring{
  position:absolute;
  left:50%;
  top:50%;
  border-radius:50%;
}

/* ------------------------　誘いの名人インフォメーションCSS　------------------------ */


.sasoi-info-btn {
  -webkit-tap-highlight-color: transparent;

  position: fixed;
  left: 30px;
  top: 170px;

  width: 30px;
  height: 30px;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 0;
  border: 2px solid rgba(255,255,255,.75);
  border-radius: 50%;

  background: #50C878;
  color: #fff;

  font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 18px;
  font-weight: 700;
  line-height: 1;

  cursor: pointer;
  box-shadow: 0 3px 8px rgba(0,0,0,.28);

  z-index: 150;

  transition:
    background-color .2s ease,
    transform .2s ease,
    box-shadow .2s ease;
}

.sasoi-info-btn:hover {
  background: #2EAD65;
  transform: scale(1.04);
  box-shadow: 0 4px 10px rgba(0,0,0,.3);
}

.sasoi-info-btn:active {
  transform: scale(.95);
}


/* ---------- モーダル背景 ---------- */


.sasoi-info-modal {
  display: none;

  position: fixed;
  inset: 0;

  box-sizing: border-box;
  padding: 16px;

  background: transparent;

  z-index: 10000;
}


.sasoi-info-modal.sasoi-info-show {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* ---------- モーダル本体 ---------- */

.sasoi-info-content {
  position: relative;

  display: flex;
  flex-direction: column;

  width: min(430px, 100%);
  max-width: 430px;

  height: auto;
  max-height: 70vh;
  max-height: 70dvh;

  box-sizing: border-box;
  padding: 0;

  overflow: hidden;

  color: #333;
  background: #f9f9f9;

  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0,0,0,.25);

  text-align: left;
  font-family: inherit;
}

/* ---------- ヘッダー ---------- */

.sasoi-info-header {
  position: relative;
  flex: 0 0 auto;

  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 52px;
  padding: 8px 48px;

  box-sizing: border-box;

  background: #f9f9f9;
  border-bottom: 1px solid #e5e5e5;
}

.sasoi-info-header h2 {
  margin: 0;

  font-size: 20px;
  font-weight: 700;
  line-height: 1.4;

  text-align: center;
}

.sasoi-info-close-top {
  position: absolute;
  top: 50%;
  right: 12px;

  width: 34px;
  height: 34px;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 0;
  border: none;
  border-radius: 50%;

  background: #eaeaea;
  color: #444;

  font-size: 25px;
  line-height: 1;

  transform: translateY(-50%);
  cursor: pointer;
}

.sasoi-info-close-top:hover {
  background: #ddd;
}

/* ---------- スクロール本文 ---------- */

.sasoi-info-body {
  flex: 1 1 auto;
  min-height: 0;

  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  padding: 18px 20px 28px;

  box-sizing: border-box;

  font-size: 15px;
  line-height: 1.8;

  overflow-wrap: anywhere;
  scrollbar-width: thin;
  scrollbar-color: #ccc transparent;
}

.sasoi-info-body p {
  margin: 0 0 14px;
}

.sasoi-info-body h4 {
  margin: 18px 0 7px;

  font-size: 16px;
  line-height: 1.5;
  font-weight: 700;
}

.sasoi-info-body hr {
  height: 1px;
  margin: 24px 0;

  border: 0;
  background: #e1e1e1;
}

.sasoi-info-body ul {
  margin: 0 0 14px;
  padding-left: 23px;
}

/* ---------- 冒頭・強調表示 ---------- */

.sasoi-info-opening {
  margin: 2px 0 14px !important;
  text-align: center;
  font-size: 20px !important;
  font-weight: 700;
}

.sasoi-info-tagline {
  margin: 12px 0 24px !important;

  color: #555;
  text-align: center;
  font-weight: 700;
}

.sasoi-info-highlight {
  padding: 10px 12px;

  border-radius: 7px;
  background: #eef6ff;

  color: #245b91;
  font-weight: 700;
  text-align: center;
}

.sasoi-info-joke {
  color: #555;
}

/* ---------- アコーディオン：大見出し ---------- */

.sasoi-info-section {
  margin: 0 0 10px;
  border: 1px solid #e2e6eb;
  border-radius: 9px;
  overflow: hidden;
  background: #fff;
}

.sasoi-info-accordion {
  -webkit-tap-highlight-color: transparent;

  width: 100%;
  min-height: 50px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 13px 14px;

  border: none;
  border-radius: 0;

  background: #fff;
  color: #333;

  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.5;
  text-align: left;

  cursor: pointer;
}

.sasoi-info-accordion:hover {
  background: #f1f6fc;
}

.sasoi-info-accordion:focus-visible {
  outline: 2px solid #2f80ed;
  outline-offset: -3px;
}

.sasoi-info-arrow {
  flex: 0 0 24px;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 24px;
  height: 24px;

  border-radius: 50%;

  background: #eaf2fc;
  color: #2f80ed;

  font-size: 17px;
  font-weight: 500;
  line-height: 1;
}

.sasoi-info-accordion[aria-expanded="true"] {
  background: #eef6ff;
  color: #245b91;
}

.sasoi-info-accordion[aria-expanded="true"] .sasoi-info-arrow {
  background: #2f80ed;
  color: #fff;
}

/* ---------- アコーディオン本文 ---------- */

.sasoi-info-panel {
  padding: 15px 14px 6px;
  border-top: 1px solid #e8edf2;
  background: #fff;
}

/* hidden属性を他のCSSで上書きさせない */
.sasoi-info-panel[hidden] {
  display: none !important;
}

/* ---------- 入れ子アコーディオン ---------- */

.sasoi-info-subsection {
  margin: 0 0 9px;

  border: 1px solid #e5e9ee;
  border-radius: 7px;

  overflow: hidden;
  background: #fff;
}

.sasoi-info-sub-accordion {
  min-height: 44px;
  padding: 10px 11px;

  background: #f7f9fc;

  font-size: 14px;
}

.sasoi-info-sub-accordion:hover {
  background: #edf3fa;
}

.sasoi-info-sub-accordion .sasoi-info-arrow {
  flex-basis: 22px;

  width: 22px;
  height: 22px;

  font-size: 15px;
}

.sasoi-info-sub-panel {
  padding: 13px 12px 4px;
}

/* ---------- 判定カード ---------- */

.sasoi-info-judgment {
  margin: 12px 0;
  padding: 12px 14px;

  border: 1px solid #e6e6e6;
  border-radius: 8px;

  background: #fff;
}

.sasoi-info-judgment h4 {
  margin: 0 0 4px;
}

.sasoi-info-judgment p {
  margin: 0 0 4px;
}

.sasoi-info-judgment > strong {
  display: inline-block;
  font-size: 18px;
}

.sasoi-info-miss {
  background: #f5f5f5;
}

.sasoi-info-miss p {
  margin-bottom: 0;
}

/* ---------- 釣果表示 ---------- */

.sasoi-info-catch {
  margin: 16px 0;
  padding: 14px;

  border-radius: 8px;
  background: #fff;

  border: 1px solid #e6e6e6;
}

.sasoi-info-catch p {
  margin: 0;
  padding: 8px 0;
}

.sasoi-info-catch p + p {
  border-top: 1px solid #eee;
}

/* ---------- 注意書き ---------- */

.sasoi-info-warning {
  margin: 14px 0;
  padding: 14px;

  border-left: 4px solid #e6a23c;
  border-radius: 6px;

  background: #fff6e8;
}

.sasoi-info-warning > strong {
  display: block;
  margin-bottom: 8px;
  color: #8a5300;
}

.sasoi-info-warning p {
  margin-bottom: 10px;
}

.sasoi-info-warning p:last-child {
  margin-bottom: 0;
}

/* ---------- 最後のメッセージ ---------- */

.sasoi-info-philosophy {
  margin: 18px 0 !important;
  line-height: 2.1;
}

.sasoi-info-ending {
  margin: 30px 0 4px !important;
  text-align: center;
  font-size: 19px !important;
  font-weight: 700;
}

/* ---------- フッター ---------- */

.sasoi-info-footer {
  flex: 0 0 auto;

  display: flex;
  justify-content: center;

  padding: 10px 16px calc(10px + env(safe-area-inset-bottom));

  border-top: 1px solid #e5e5e5;
  background: #f9f9f9;
}

.sasoi-info-close-bottom {
  min-width: 110px;

  padding: 9px 22px;
  border: none;
  border-radius: 7px;

  background: #e3e3e3;
  color: #333;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;
}

.sasoi-info-close-bottom:hover {
  background: #d5d5d5;
}

/* ---------- 小さな画面への対応 ---------- */

@media (max-width: 480px) {
  .sasoi-info-modal {
    padding: 10px;
  }

  .sasoi-info-content {
    width: 100%;
    max-height: 70vh;
    max-height: 70dvh;
    border-radius: 10px;
  }

  .sasoi-info-body {
    padding: 15px 12px 24px;
    font-size: 14px;
  }

  .sasoi-info-accordion {
    padding: 12px;
    font-size: 14px;
  }

  .sasoi-info-sub-accordion {
    padding: 10px;
    font-size: 13px;
  }

  .sasoi-info-opening {
    font-size: 19px !important;
  }

  .sasoi-info-ending {
    font-size: 18px !important;
  }
}


/* ------------------------　誘いの名人インフォメーションCSS　------------------------ */




/* --------------------------------------------　CSS最後　-------------------------------------------- */

`;

document.head.appendChild(style);

// =================================
// ◎ BITE発生後の「300ms経過による時間切れ」だけを管理
// =================================

let sasoiBiteTimeoutTimer = null;

// =================================
// ◎ 通常譜面と組み合わせ譜面の切り替え用
// =================================

let sasoiCombinedPlay = false;

// ------------------------------------
// 今、組み合わせ譜面の何番目をプレイしているか
// ------------------------------------

let sasoiCombinedCharts = [];
let sasoiCombinedChartIndex = 0;

// =================================
// ◎ 今回のプレイで釣った匹数
// =================================
//
// sasoiTotalCatchCountとは別管理。
//
// sasoiTotalCatchCount
// → アプリ全体の累計釣果
//
// sasoiCurrentCatchCount
// → 今回の1プレイで釣った匹数
//
// =================================

let sasoiCurrentCatchCount =
0;


// =================================
// ◎ 釣果投入アニメーション管理
// =================================
//
// プレイごとに番号を更新する。
// リトライした場合、前回の魚アニメーションを
// 次のプレイへ持ち越さないために使用する。
// =================================

let sasoiCatchAnimationSessionId =
  0;

// =================================
// ◎ 現在のプレイの累計釣果
// =================================
//
// 現在はゲーム開始時に0へリセット。
// HITするたびに
// 1匹 / 2匹 / 3匹を加算する。
// =================================

let sasoiTotalCatchCount =
  0;

// =================================
// ◎ 累計釣果表示用タイマー
// =================================
//
// HIT表示とは別に、
// HITから4秒後に累計釣果を反映する。
// =================================

let sasoiCatchCountTimer =
  null;

// -------------------------------
// 一時停止状態
// -------------------------------

let sasoiTimer = null;

let sasoiAnimationFrame = null;

let sasoiPlaying = false;

let sasoiPaused = false;

// =================================
// ◎ 一時停止前の判定ループ状態
// =================================

let sasoiWasAnimationRunning = false;

// -------------------------------
// 譜面再生管理
// -------------------------------

let sasoiIndex = 0;

let sasoiPlayTimer = null;

let sasoiPlaySessionId = 0;
let sasoiClearedSession = null;
let sasoiRelease = null;

// -------------------------------
// 一時停止ボタン
// -------------------------------

let sasoiPauseButtonHideTimer = null;

// =================================
// ◎ 一時停止用タイマー管理
// =================================

let sasoiPlayTimerStartedAt = null;

let sasoiPlayTimerDelay = null;

let sasoiPlayTimerRemaining = null;
// 310px → -40px を2.5秒で移動する共通の譜面。
const SASOI_NOTE_DURATION = 2500;
const SASOI_PX_PER_MS = 350 / SASOI_NOTE_DURATION;
let sasoiTrack = null;

// 先読みは選択中と前後だけ。表示の切り替えは従来の譜面選択処理に任せる。
const sasoiBackgrounds = new Map();
function prepareSasoiBackgrounds(index, neighbors = true){
  if(sasoiPlaying || !document.getElementById("sasoiToggleBtn")?.checked) return;
  const count = sasoiScoreList.length;
  if(index < 0 || index >= count) return;

  const urls = (neighbors ? [0, 1, -1] : [0]).map(offset =>
    sasoiScoreList[(index + offset + count) % count].background
  );
  for(const url of sasoiBackgrounds.keys()){
    if(!urls.includes(url)) sasoiBackgrounds.delete(url);
  }
  urls.forEach((url, i)=>{
    if(!url || sasoiBackgrounds.has(url)) return;
    const image = new Image();
    image.decoding = "async";
    if(i !== 0) image.fetchPriority = "low";
    image.onerror = ()=>{
      if(sasoiBackgrounds.get(url) === image) sasoiBackgrounds.delete(url);
    };
    sasoiBackgrounds.set(url, image);
    image.src = url;
  });

  // 大きな画像をまとめて展開せず、表示予定の1枚だけを準備する。
  const target = sasoiBackgrounds.get(urls[0]);
  if(target?.decode) target.decode().catch(()=>{});
}

// -------------------------------
// 初期表示生成
// -------------------------------
function initSasoiNoMeijin(){

// =================================
// デバッグ表示 ON/OFF
// true  : 開発表示
// false : 非表示（完成版）
// =================================

const SASOI_DEBUG_MODE = false;


// -------------------------------
// プレイヤー状態
// -------------------------------

let sasoiAction = "release";

// =================================
// ◎ 譜面タイトルアニメーション管理
// =================================

let sasoiScoreTitleAnimationTimer =
  null;

let sasoiScoreNoteStartTimer =
  null;


let sasoiStartTime = null;

let sasoiScoreStartTimer = null;


// -------------------------------
// 現在判定対象の音符
// -------------------------------

let currentSasoiNote = null;

// -------------------------------
// デバッグ表示
// -------------------------------

let sasoiDebugText = {

 player:"RELEASE",

 note:"NONE",

 stop:"NO",

 fish:"OFF"

};

// -------------------------------
// ホールド時間管理
// -------------------------------

let sasoiPressStartTime = null;

// PRESS入力待ち猶予時間
let sasoiPressWaiting = false;

let sasoiHoldTime = 0;


// -------------------------------
// 新しいpress操作が発生した変数
// -------------------------------

let sasoiPressPending =
  false;


// =================================
// ★ PRESS操作時の判定情報
// =================================

let sasoiPressPendingDistance =
  null;

let sasoiPressPendingDifferenceX =
  null;

let sasoiPressPendingNoteId =
  null;

// -------------------------------
// 魚状態管理
// -------------------------------

// ◎が発生しているか
let sasoiFishOn = false;

// 止め成立状態
let sasoiStopReady = false;

// ◎が発生した時間
let sasoiFishTime = null;

// ◎アワセ受付中か
let sasoiBiteWaiting = false;

// ◎アワセ受付開始時間
let sasoiBiteStartTime = null;

let sasoiBiteActionAtStart = null;

let sasoiBiteReleasePending = false;


// ◎アワセ受付時間
const SASOI_BITE_WINDOW = 500;

// =================================
// ◎ アワセタイミング判定
// =================================

// 0～29ms
// → 早すぎて魚がまだ掛からない
const SASOI_BITE_TOO_EARLY = 30;

// 30～99ms
// → 超早合わせでもHIT
const SASOI_BITE_EARLY_START = 30;
const SASOI_BITE_EARLY_END = 100;

// 100～269ms
// → 通常のHITゾーン
const SASOI_BITE_BEST_START = 100;
const SASOI_BITE_BEST_END = 270;

// 270～399ms
// → 遅めでもHIT
const SASOI_BITE_LATE_START = 270;
const SASOI_BITE_LATE_END = 400;

// 400ms以上
// → 遅すぎてLOST
const SASOI_BITE_TOO_LATE = 400;

// 釣果結果
let sasoiResult = null;


// -------------------------------
// 魚の興味ゲージ
// -------------------------------

// 誘いが成功するほど上昇
let sasoiInterestGauge = 0;



// ゲージ最大値
const SASOI_INTEREST_MAX = 200;

// ◎が発生できる最低ゲージ
const SASOI_INTEREST_REQUIRED = 160;


// 演出中かどうかのフラグ

let sasoiHitAnimating = false;


// ========================================== 楽譜データ ==========================================

// ==========================================
// 現在選択中の譜面
// ==========================================

const sasoiSelectionKey = "sasoiLastSelectedScoreId";
let sasoiSelectedScoreIndex = 0;

let sasoiScore =
sasoiScoreList[
sasoiSelectedScoreIndex
].score;

function setSasoiSelectedScore(
index
){

// ---------------------------------
// 譜面番号を範囲内に収める
// ---------------------------------

if(
index <
0
){

index =
sasoiScoreList.length - 1;

}

if(
index >=
sasoiScoreList.length
){

index =
0;

}

// ---------------------------------
// 現在の譜面データを取得
// ---------------------------------

const selectedScore =
sasoiScoreList[
index
];

// ---------------------------------
// 譜面情報が存在しない場合
// ---------------------------------

if(
!selectedScore
){

console.log(
"🎵 譜面変更失敗：譜面データがありません"
);

return;

}

// =================================
// ◎ メニューのクリア印を更新
// =================================

updateSasoiScoreSelectClear(selectedScore);


// =================================
// ◎ 選択中譜面のロック状態を確認
// =================================
//
// 未解放譜面でも選択は可能。
// ロック中の場合だけ、
// メニュー側に解放条件を表示する。
// =================================

const unlockStatus =
getSasoiScoreUnlockStatus(
selectedScore.id
);

if(
!unlockStatus.unlocked
){

showSasoiLockedMessage(
unlockStatus.unlockMessage
);

console.log(
"🎵 選択中の譜面はロック中:",
selectedScore.id,
unlockStatus.unlockMessage
);

}
else{

hideSasoiMenuUnlockMessage();

}



// ---------------------------------
// 選択中譜面を保存
// ---------------------------------
//
// 未解放譜面でも「表示・選択」は可能。
// プレイ開始時に別途解放チェックを行う。
// ---------------------------------

sasoiSelectedScoreIndex =
index;

// 手動選択とクリア後の自動移動を共通で記憶する。
try{
  biteStore.setItem(sasoiSelectionKey, selectedScore.id);
}catch(error){
  console.warn("選択した誘技を保存できませんでした", error);
}

// =================================
// ◎ 組み合わせ譜面か判定
// =================================

const isCombined =
selectedScore.isCombined === true ||
Array.isArray(
selectedScore.charts
);

// ---------------------------------
// 組み合わせ状態を保存
// ---------------------------------

sasoiCombinedPlay =
isCombined;

// ---------------------------------
// 現在の譜面の背景データを取得
// ---------------------------------

applySasoiScoreBackground(
selectedScore
);

// =================================
// ◎ 通常譜面
// =================================

if(
!isCombined
){

// ---------------------------------
// 譜面データをゲームへ渡す
// ---------------------------------

sasoiScore =
selectedScore.score;

console.log(
"🎵 通常譜面を選択:",
selectedScore.id,
selectedScore.number,
selectedScore.title
);

}

// =================================
// ◎ 組み合わせ譜面
// =================================

else{

// ---------------------------------
// 組み合わせ譜面では、
// 最初の譜面を取得する。
//
// ここではまだプレイ開始しない。
// 実際の開始処理で
// charts[0] を使用する。
// ---------------------------------

const firstChartId =
selectedScore.charts &&
selectedScore.charts.length >
0
? selectedScore.charts[0]
: null;

const firstChart =
getSasoiScoreById(
firstChartId
);

if(
firstChart
){

sasoiScore =
firstChart.score;

}

else{

sasoiScore =
[];

console.log(
"🎵 組み合わせ譜面：最初の譜面を取得できません",
selectedScore.id
);

}

console.log(
"🎵 組み合わせ譜面を選択:",
selectedScore.id,
selectedScore.number,
selectedScore.title,
"構成:",
selectedScore.charts
);

}

// =================================
// ◎ 譜面ごとの釣果HIGHを表示
// =================================
//
// 通常譜面:
// score01 → score01専用HIGH
//
// 組み合わせ譜面:
// combined01 → combined01専用HIGH
//
// =================================

updateSasoiCatchRecordHighDisplay();

// ---------------------------------
// デバッグ
// ---------------------------------

console.log(
"🎵 譜面変更:",
selectedScore.id,
selectedScore.number,
selectedScore.title,
"combined:",
sasoiCombinedPlay
);

}


// ==========================================
// ◎ 現在選択中の譜面を取得
// ==========================================
//
// sasoiScoreManager.js内部からも使用でき、
// SasoiNoMeijin.jsからも使用できるように
// windowへ公開する。
//
// ==========================================

function getSelectedSasoiScore(){

return sasoiScoreList[
sasoiSelectedScoreIndex
];

}

// ==========================================
// ◎ 現在選択中の譜面を外部公開
// ==========================================
//
// SasoiNoMeijin.js側から
//
// window.getSelectedSasoiScore()
//
// で現在の譜面を取得できるようにする。
//
// ==========================================

window.getSelectedSasoiScore =
getSelectedSasoiScore;



function getSasoiGaugeHighScoreStorageKey(){

const scoreData =
getSelectedSasoiScore();

if(
!scoreData ||
!scoreData.id
){

console.log(
  "🎣 譜面別ハイスコア保存キー取得失敗"
);

return null;

}

return (
"sasoiGaugeHighScore_" +
scoreData.id
);

}


// ==========================================
// 譜面選択
// スライドアニメーション
// ==========================================

function animateSasoiScoreSelect(
  direction
){

  const selectText =
    document.querySelector(
      ".sasoi-score-select-text"
    );


  if(!selectText){

    return;

  }


  // ------------------------------------------
  // 現在のアニメーションを解除
  // ------------------------------------------

  selectText.classList.remove(
    "slide-from-bottom",
    "slide-from-top"
  );


  // ------------------------------------------
  // ブラウザに一度描画させる
  //
  // これが重要
  // 同じアニメーションを連続して
  // 再生できるようにする
  // ------------------------------------------

  void selectText.offsetWidth;


  // ------------------------------------------
  // 選択中状態
  // ------------------------------------------

  selectText.classList.add(
    "is-selected"
  );


  // ------------------------------------------
  // スライド方向
  // ------------------------------------------

  if(
    direction === "up"
  ){

    selectText.classList.add(
      "slide-from-bottom"
    );

  }

  else if(
    direction === "down"
  ){

    selectText.classList.add(
      "slide-from-top"
    );

  }

}

// ==========================================
// 初期画面
// 譜面選択表示更新
// ふりがな対応
// 譜面ごとの色変更対応
// ==========================================

function updateSasoiScoreSelectDisplay(){

const selectedScore =
getSelectedSasoiScore();

if(!selectedScore){


return;


}

// ==========================================
// ◎ 選択中の譜面に合わせて背景変更
// ==========================================

applySasoiScoreBackground(
selectedScore
);

// ==========================================
// 譜面番号
// ==========================================

const numberDisplay =
document.getElementById(
"sasoiScoreSelectNumber"
);

if(numberDisplay){


numberDisplay.innerHTML = `

  <ruby>

    ${selectedScore.number}

    <rt>
      ${selectedScore.numberKana || ""}
    </rt>

  </ruby>

`;


}



  // ==========================================
  // 譜面タイトル
  // ==========================================

  const titleDisplay =
    document.getElementById(
      "sasoiScoreSelectTitle"
    );


  if(titleDisplay){

    titleDisplay.innerHTML = `

      <ruby>

        ${selectedScore.title}

        <rt>
          ${selectedScore.titleKana || ""}
        </rt>

      </ruby>

    `;

  }

  // ------------------------------------------
  // 選択中の譜面を強調
  // ------------------------------------------

  const selectText =
    document.querySelector(
      ".sasoi-score-select-text"
    );


  if(selectText){

    selectText.classList.add(
      "is-selected"
    );

  }


  // ==========================================
  // 難易度
  // ==========================================

  const difficultyDisplay =
    document.getElementById(
      "sasoiScoreSelectDifficulty"
    );


  if(difficultyDisplay){

    difficultyDisplay.textContent =
      selectedScore.difficulty || "";

  }


// ==========================================
// 譜面ごとのテーマカラー
// ==========================================

let scoreColor =
"#294C60";

// ------------------------------------------
// 第壱譜
// 藍
// ------------------------------------------

if(
selectedScore.id === "score01"
){


scoreColor =
  "#294C60";


}

// ------------------------------------------
// 第弐譜
// 深緑
// ------------------------------------------

else if(
selectedScore.id === "score02"
){


scoreColor =
  "#3F6254";


}

// ------------------------------------------
// 第参譜
// えんじ
// ------------------------------------------

else if(
selectedScore.id === "score03"
){


scoreColor =
  "#7A3E3E";


}

// ------------------------------------------
// 第肆譜
// 茶
// ------------------------------------------

else if(
selectedScore.id === "score04"
){


scoreColor =
  "#6B5B3E";


}

// ------------------------------------------
// 第伍譜
// 紫
// ------------------------------------------

else if(
selectedScore.id === "score05"
){


scoreColor =
  "#765A75";


}

// ------------------------------------------
// 第陸譜
// 青灰
// ------------------------------------------

else if(
selectedScore.id === "score06"
){


scoreColor =
  "#4E6572";


}

// ------------------------------------------
// 第漆譜
// 苔
// ------------------------------------------

else if(
selectedScore.id === "score07"
){


scoreColor =
  "#6A7048";


}

// ------------------------------------------
// 第捌譜
// 赤茶
// ------------------------------------------

else if(
selectedScore.id === "score08"
){


scoreColor =
  "#8A6046";


}

// ------------------------------------------
// 第玖譜
// 鉄紺
// ------------------------------------------

else if(
selectedScore.id === "score09"
){


scoreColor =
  "#536B78";


}

// ------------------------------------------
// 第拾譜
// 琥珀茶
// ------------------------------------------

else if(
selectedScore.id === "score10"
){


scoreColor =
  "#806044";


}

// ------------------------------------------
// 第拾壱譜
// 藤鼠
// ------------------------------------------

else if(
selectedScore.id === "score11"
){


scoreColor =
  "#685A72";


}

// ------------------------------------------
// 第拾弐譜
// 青緑
// ------------------------------------------

else if(
selectedScore.id === "score12"
){


scoreColor =
  "#426B68";


}

// ------------------------------------------
// 第拾参譜
// 錆
// ------------------------------------------

else if(
selectedScore.id === "score13"
){


scoreColor =
  "#79504A";


}

// ------------------------------------------
// 第拾肆譜
// 草灰
// ------------------------------------------

else if(
selectedScore.id === "score14"
){


scoreColor =
  "#59634D";


}

// ------------------------------------------
// 第拾伍譜
// 葡萄
// ------------------------------------------

else if(
selectedScore.id === "score15"
){


scoreColor =
  "#704F5B";


}



  // ==========================================
  // 譜面選択部分へ色を反映
  // ==========================================

  const scoreSelect =
    document.getElementById(
      "sasoiScoreSelect"
    );


  if(scoreSelect){

    scoreSelect.style.setProperty(
      "--sasoi-score-color",
      scoreColor
    );

  }


  // ==========================================
  // 個別表示にも色を反映
  // ==========================================

  if(numberDisplay){

    numberDisplay.style.color =
      scoreColor;

  }


  if(titleDisplay){

    titleDisplay.style.color =
      scoreColor;

  }


  if(difficultyDisplay){

    difficultyDisplay.style.color =
      scoreColor;

  }

}



// ==========================================
// ゲーム画面
// 選択中の譜面名を表示
// ==========================================

function updateSasoiGameScoreDisplay(){

  // ----------------------------------------
  // 現在選択されている譜面を取得
  // ----------------------------------------

  const selectedScore =
    getSelectedSasoiScore();


  // ----------------------------------------
  // 譜面が取得できなければ終了
  // ----------------------------------------

  if(!selectedScore){

    return;

  }

updateSasoiScoreSelectClear(selectedScore);

// ==========================================
// ◎ 選択中の譜面に合わせて背景変更
// ==========================================

applySasoiScoreBackground(
selectedScore
);


  // ----------------------------------------
  // ゲーム画面
  // 譜面番号表示
  // ----------------------------------------

  const numberDisplay =
    document.getElementById(
      "sasoiGameScoreNumber"
    );


  // ----------------------------------------
  // ゲーム画面
  // 譜面タイトル表示
  // ----------------------------------------

  const titleDisplay =
    document.getElementById(
      "sasoiGameScoreTitle"
    );


  // ----------------------------------------
  // 譜面番号を反映
  // ----------------------------------------

  if(numberDisplay){

    numberDisplay.textContent =
      selectedScore.number;

  }


  // ----------------------------------------
  // 譜面タイトルを反映
  // ----------------------------------------

  if(titleDisplay){

    titleDisplay.textContent =
      selectedScore.title;

  }

}

// ========================================== 譜面一覧 ==========================================

const area =
document.getElementById(
  "SasoiNoMeijinArea"
);


if(!area) return;


// メニュー

area.innerHTML = `

<div
  class="sasoi-panel"
  id="sasoiMenu"
>

<div class="sasoi-title" id="sasoiDebugCommandArea"><span class="sasoi-title-text">誘</span><span class="sasoi-title-text">い</span><span class="sasoi-title-text">の</span><span class="sasoi-title-text">名</span><span class="sasoi-title-text">人</span></div>


<!-- =================================
     譜面選択
================================= -->

<div class="sasoi-score-select" id="sasoiScoreSelect" > <div class="sasoi-score-select-text" >
<span
  class="sasoi-score-select-name"
  id="sasoiScoreSelectNumber"
></span>

<span
  class="sasoi-score-select-title"
  id="sasoiScoreSelectTitle"
></span>

<span
  class="sasoi-score-select-difficulty"
  id="sasoiScoreSelectDifficulty"
></span>
</div> <!-- 譜面クリア済み表示 --> <div class="sasoi-score-select-clear" id="sasoiScoreSelectClear" > 誘技クリア </div> <div class="sasoi-score-select-arrows" >
<button
  type="button"
  class="sasoi-score-select-arrow up"
  id="sasoiScoreSelectUp"
>
  ▲
</button>

<button
  type="button"
  class="sasoi-score-select-arrow down"
  id="sasoiScoreSelectDown"
>
  ▼
</button>
</div>
  <!-- =================================
       誘技未解放表示用
  ================================= -->
<div
  id="sasoiMenuUnlockMessage"
  class="sasoi-menu-unlock-message"
>
</div>
 </div>


  <!-- =================================
       スタート
  ================================= -->

  <button
    class="sasoi-start-btn"
    id="sasoiStartBtn"
  >

    スタート<span class="sasoi-start-sheen" aria-hidden="true"></span>

  </button>

<!-- ======================= 誘いの名人インフォメーションボタン ======================= -->

<button
  type="button"
  id="sasoiInfoBtn"
  class="sasoi-info-btn"
  aria-label="誘いの名人 インフォメーション"
  aria-controls="sasoiInfoModal"
  aria-expanded="false">
  i
</button>



<!-- =================================
   デバッグ用誘技解放・各種リセット
   隠しコマンドで表示
================================= -->

<button
type="button"
id="sasoiDebugUnlockResetBtn"
class="sasoi-debug-unlock-reset-btn"
>

全履歴リセット </button>

<!-- ======================= 全履歴リセット確認モーダル ======================= -->

<div
  id="sasoiDebugResetConfirmModal"
  class="sasoi-highscore-reset-modal"
>

  <div
    class="sasoi-highscore-reset-panel"
    id="sasoiDebugResetConfirmPanel"
  >

    <div class="sasoi-highscore-reset-title">
      全履歴リセット
    </div>

    <div class="sasoi-highscore-reset-message">
      誘いの名人の全履歴をリセットしますか？
    </div>

    <div class="sasoi-highscore-reset-buttons">

      <button
        type="button"
        id="sasoiDebugResetConfirmCancel"
        class="sasoi-highscore-reset-button cancel"
      >
        キャンセル
      </button>

      <button
        type="button"
        id="sasoiDebugResetConfirmOK"
        class="sasoi-highscore-reset-button ok sasoi-debug-reset-confirm-button"
      >
        リセット
      </button>

    </div>

  </div>

</div>

</div>

<!-- =================================
     誘技クリア印
================================= -->

<div
  id="sasoiClearStamp"
  class="sasoi-clear-stamp"
>
  誘技クリア
</div>


<!-- =================================
     ゲーム終了時の誘技解放表示
     ※ メニューの外
     ※ ゲーム画面の外
================================= -->

<div
  id="sasoiUnlockMessage"
  class="sasoi-unlock-message"
>
</div>

<!-- ======================= 誘いの名人インフォメーションモーダル ======================= -->

<div
  id="sasoiInfoModal"
  class="sasoi-info-modal"
  aria-hidden="true">

  <div
    class="sasoi-info-content"
    role="dialog"
    aria-modal="true"
    aria-labelledby="sasoiInfoTitle">

    <div class="sasoi-info-header">
      <h2 id="sasoiInfoTitle">誘いの名人</h2>
      <button
        type="button"
        id="sasoiInfoCloseTop"
        class="sasoi-info-close-top"
        aria-label="閉じる">×</button>
    </div>

    <div class="sasoi-info-body">

      <p class="sasoi-info-opening">
        その誘技に、興味はありますか？
      </p>

      <p class="sasoi-info-tagline">
        流れるリズムで興味を誘う、<br>
        いつかあなたも「 誘名人 」
      </p>

      <!-- 1. 誘技とは -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🎵 誘技とは？</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>「誘技」とは、<strong>魚の興味を引き出す誘いの技</strong>。</p>

          <p>流れるリズムに合わせて、<br>
          タイミングよく誘技を刻みましょう。</p>

          <p class="sasoi-info-highlight">
            誘技を刻む → 魚の興味が高まる
          </p>

          <p>これが「誘いの名人」の基本です。</p>

          <p>また、誘技をクリアすることで、次のステップへ進めるようになります。</p>
        </div>
      </section>

      <!-- 2. 基本の遊び方 -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🎮 基本の遊び方</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>湖のドーム船で、ワカサギを誘ってみましょう！</p>

          <p>メニューの<strong>▲▼</strong>や誘技名の上下スワイプで誘技を選びます。誘技名をタップすると次へ進みます。</p>
          <p>スタートしたら、釣り穴を流れる「●」「○」「ー」に合わせて、青いタップボタンで誘技を刻みましょう。</p>

          <h4>● の操作</h4>
          <p>「●」が穂先に来たタイミングで、<strong>指を置く（タップ）</strong>。</p>

          <h4>○ の操作</h4>
          <p>「○」が穂先に来たタイミングで、<strong>指を離す（リリース）</strong>。</p>

          <h4>ー の操作</h4>
          <p>「ー」が穂先を通過している間は、<strong>指を置き続ける（長押し）</strong>。</p>

          <p>最後に流れてくる「◎」は「アワセ」のタイミング。</p>

          <h4>◎ の操作</h4>
          <p>「◎」が穂先に来たタイミングで、<strong>指を離す（リリース＝アワセ）</strong>。</p>

          <p>早すぎてもLOST、遅すぎてもLOSTの可能性が…<br>
          ちょうど良い「アワセ」のタイミングを見つけてワカサギをHIT!させましょう。</p>

          <p>ただし…「誘名人」級になると…</p>
          <p class="sasoi-info-joke">「◎」が消える!?とか…</p>
        </div>
      </section>

      <!-- 3. 興味ゲージと判定 -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>❤️ 興味ゲージと判定</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>「興味ゲージ」は、<strong>魚がどれだけあなたの誘いに興味を持っているか</strong>を表します。</p>

          <p>正確な誘技を刻むほど、興味ゲージを高めることができます。</p>

          <p>操作のタイミングによって、<strong>魚の興味の高まり方</strong>が変わります。</p>

          <div class="sasoi-info-judgment">
            <h4>PERFECT</h4>
            <p>最高のタイミング。</p>
            <strong>＋10</strong>
          </div>

          <div class="sasoi-info-judgment">
            <h4>GOOD</h4>
            <p>良いタイミング。</p>
            <strong>＋6</strong>
          </div>

          <div class="sasoi-info-judgment">
            <h4>BAD</h4>
            <p>少しタイミングがずれています。</p>
            <strong>＋4</strong>
          </div>

          <div class="sasoi-info-judgment sasoi-info-miss">
            <h4>MISS</h4>
            <p>たまにはそんな事もあるでしょう。</p>
            <strong>＋0</strong>
          </div>
        </div>
      </section>

      <!-- 4. 興味ゲージと釣果 -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🎣 興味ゲージと釣果</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>興味ゲージが<strong>160以上</strong>になったら、アワセでHITを狙いましょう。成功したときの釣果は、ゲージの数値で決まります。</p>

          <div class="sasoi-info-catch">
            <p><strong>興味ゲージ 160〜189</strong><br>シングル！＝1匹</p>
            <p><strong>興味ゲージ 190〜199</strong><br>ダブル！！＝2匹</p>
            <p><strong>興味ゲージ 200以上</strong><br>トリプル！！！＝3匹</p>
          </div>

          <p class="sasoi-info-joke">
            <strong>ただし…「アワセ」のタイミングも大事</strong>
          </p>
        </div>
      </section>

      <!-- 5. 誘技クリア -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🏆 誘技クリア</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>1回のプレイで目標の釣果に届くと、<strong>「誘技クリア」</strong>の印が付きます。</p>
          <ul>
            <li>段重系・誘挟系・誘連系は各誘技で2匹以上</li>
            <li>秘伝系は各誘技で6匹以上</li>
            <li>熟誘技・誘名人は誘技ごとに50匹・100匹・200匹のいずれか</li>
          </ul>
          <p>同じグループの誘技をすべてクリアすると、次のグループが解放されます。未解放の誘技を選ぶと、解放条件を確認できます。</p>
          <p>クリア後に「戻る」でメニューに戻ると、横判が押されて次の誘技へ移ります。グループ解放時は、途中の誘技名を順に表示しながら新しく解放されたグループの先頭まで移り、解放名を表示します。途中でタップすると、自動移動を止められます。</p>
          <p>最後の誘技や、端末で視差効果などの動きを減らす設定を有効にしているときは、自動移動しません。</p>
        </div>
      </section>

      <!-- 6. 誘技一時停止 -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>⏸ 誘技一時停止</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>音符が流れる緑の釣り穴をタップすると、中央に<strong>Ⅱ</strong>が約2秒間表示されます。表示中に<strong>Ⅱ</strong>をタップすると一時停止します。</p>
          <p><strong>▶</strong>をタップすると、続きから再開できます。</p>
        </div>
      </section>

      <!-- 7. 知っておくと便利なこと -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>💡 知っておくと便利なこと</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>

          <!-- 小項目：誘技タイトル -->
          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>📖 誘技タイトル</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p>誘技のタイトルには、<strong>その誘技をプレイするためのヒント</strong>が隠されています。</p>

              <p>プレイ前にタイトルにも注目してみてください。</p>
              <p>最後に選んだ誘技はこの端末に記憶され、次回もその誘技が表示されます。クリア後に自動で移った誘技も対象です。</p>
            </div>
          </section>

          <!-- 小項目：タップボタン -->
          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>👆 タップボタンは移動可能</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p>誘技開始から<strong>10秒間</strong>は、青いタップボタンを指でドラッグして移動できます。</p>

              <ul>
                <li>タップしやすい位置への移動</li>
                <li>苦手な方の手に持ち替えてプレイする<br>セルフ鍛錬機能（笑）</li>
              </ul>
            </div>
          </section>

          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>🎨 電動リールの色替え</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p>ゲーム画面左下の<strong>電動リール本体</strong>をタップしてみましょう。タップするたびに色が変わり、全20色を順番に楽しめます。</p>
              <p>選んだ色はこの端末に保存され、次回も同じ色で遊べます。</p>
            </div>
          </section>

          <!-- 小項目：ハイスコア -->
          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>🏆 誘技ハイスコア</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p>興味ゲージと釣果のハイスコアは、誘技ごとに記録されます。リセットしたい方の<strong>「HIGH」をダブルタップ</strong>してください。</p>

              <p>自己ベストの達成感を、もう一度。</p>

              <p>確認メッセージが出るのでご安心ください。</p>
            </div>
          </section>

          <!-- 小項目：誘技カウント -->
          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>🎣 誘技カウント</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p>「誘技カウント（現誘技/誘技合計数）」は、<strong>残り誘技があとどのくらいか</strong>を知るためのものです。</p>

              <p>今どこまで進んでいるのかを確認しながら、誘技クリアを目指し、最後の一匹まで誘い続けましょう。</p>
            </div>
          </section>

          <!-- 小項目：リトライ -->
          <section class="sasoi-info-subsection">
            <button type="button" class="sasoi-info-accordion sasoi-info-sub-accordion"
              aria-expanded="false">
              <span>🔄 リトライ</span>
              <span class="sasoi-info-arrow">＋</span>
            </button>

            <div class="sasoi-info-panel sasoi-info-sub-panel" hidden>
              <p><strong>誘技スタートに失敗したとき。</strong></p>
              <p><strong>誘技に納得がいかなかったとき。</strong></p>
              <p><strong>「アワセ」に失敗したとき。</strong></p>

              <p>そんなときは「リトライ」で、同じ誘技を最初からやり直せます。</p>

              <p><strong>気持ち良い誘技のために、何度でもリトライ（笑）</strong></p>
            </div>
          </section>

        </div>
      </section>

      <!-- 8. ON / OFF -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🐟「誘いの名人」ON／OFF</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>「誘いの名人」は、<strong>ON／OFFを切り替えることができます。</strong></p>

          <p><strong>リアルの釣りに専念したいとき → OFFで集中。</strong></p>

          <p><strong>リアルの釣りが渋いとき → ONで疑似誘技に切り替え（笑）。</strong></p>

          <p>その日の気分でお楽しみください。</p>
        </div>
      </section>

      <!-- 9. 裏コマンド -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🎁 ここまで読んでくれた方へ</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>ここまで読んでくれたあなたに、一つだけ裏コマンドを紹介します。</p>

          <h4>🔓 隠しボタン</h4>

          <p><strong>「誘いの名人」のタイトルを10回タップ</strong>すると、全履歴リセットボタンが出現します。</p>

          <div class="sasoi-info-warning">
            <strong>⚠ 注意！</strong>
            <p>全履歴リセットボタンをタップすると、確認画面が表示されます。</p>
            <p>確認画面で「リセット」を選ぶと、すべての誘技のハイスコアとクリア・解放の記録が消えます。最後に選んだ誘技と電動リールの色は残ります。</p>
          </div>

          <p>あなたの思い出は消えませんが、記録をリセットして、初心に戻って誘技することができます。</p>
        </div>
      </section>

      <!-- 10. 最後に -->
      <section class="sasoi-info-section">
        <button type="button" class="sasoi-info-accordion"
          aria-expanded="false">
          <span>🌟 最後に</span>
          <span class="sasoi-info-arrow">＋</span>
        </button>

        <div class="sasoi-info-panel" hidden>
          <p>魚を誘うということは…</p>

          <p class="sasoi-info-philosophy">
            <strong>誘技を興味に変えること。</strong><br>
            <strong>誘技を重ねること。</strong><br>
            <strong>魚にアワセること。</strong>
          </p>

          <p>その一つひとつが<br>
          「誘名人」へとつづく道</p>

          <p class="sasoi-info-ending">
            その誘技に、興味はありますか？
          </p>
        </div>
      </section>

    </div>

    <div class="sasoi-info-footer">
      <button
        type="button"
        id="sasoiInfoCloseBottom"
        class="sasoi-info-close-bottom">
        閉じる
      </button>
    </div>

  </div>
</div>

<!-- ======================= 誘いの名人インフォメーションモーダル ======================= -->

</div>

<!-- =================================
     ゲーム画面
================================= -->

<div
  class="sasoi-game"
  id="sasoiGame"
>

<!--
<div 
  class="sasoi-debug"
  id="sasoiDebug">

  DEBUG

</div>
-->

<!-- =================================
     興味ゲージ
================================= -->

<div class="sasoi-interest-gauge">

  <!-- =================================
       魚アイコン
       点灯しているメモリの中央を移動
  ================================= -->

<div
  id="sasoiGaugeFish"
  class="sasoi-gauge-fish"
  aria-hidden="true"
>
  <img
    src="images/wakasagi.webp"
    alt=""
  >
</div>

<!-- =================================
     誘技数表示
================================= -->

<div id="sasoiChartProgress" aria-hidden="true">
<span id="sasoiChartProgressLabel">誘技</span>

<span id="sasoiChartProgressNumber"> <span id="sasoiChartProgressCurrent">001</span> <span>/</span> <span id="sasoiChartProgressTotal">003</span> </span> </div>


<!-- =================================
     興味ゲージ数値表示
================================= -->

<div class="sasoi-gauge-values">

<!-- ハイスコア -->

<span
id="sasoiGaugeHighScore"
class="sasoi-gauge-highscore"

>

<span
class="sasoi-gauge-highscore-label"

> HIGH</span>

<span
id="sasoiGaugeHighScoreNumber"
class="sasoi-gauge-highscore-number"

> 0</span>

</span>


  <!-- 今回の加算値 -->

<span
id="sasoiGaugeAdd"
class="sasoi-gauge-add"

> </span>

  <!-- 現在の合計値 -->

<span
id="sasoiGaugeTotal"
class="sasoi-gauge-total"

> 0</span>

</div>


<!-- =================================
     譜面名
     選択中の譜面を表示
================================= -->

<div class="sasoi-score-name">

  <div
    class="sasoi-score-number"
    id="sasoiGameScoreNumber"
  >
    第壱譜
  </div>

  <div
    class="sasoi-score-title"
    id="sasoiGameScoreTitle"
  >
    三誘一間・三段重
  </div>

</div>


  <!-- =================================
       通常メモリ
       8px × 12px
       12個

       右 → 左
       青4 → 緑4 → 黄4
  ================================= -->

  <div class="sasoi-gauge-normal">

    <span data-gauge-index="0"></span>
    <span data-gauge-index="1"></span>
    <span data-gauge-index="2"></span>
    <span data-gauge-index="3"></span>

    <span data-gauge-index="4"></span>
    <span data-gauge-index="5"></span>
    <span data-gauge-index="6"></span>
    <span data-gauge-index="7"></span>

    <span data-gauge-index="8"></span>
    <span data-gauge-index="9"></span>
    <span data-gauge-index="10"></span>
    <span data-gauge-index="11"></span>

  </div>


  <!-- =================================
       高さ16pxメモリ
       8px × 16px
       8個
  ================================= -->

  <div class="sasoi-gauge-high">

    <span data-gauge-index="12"></span>
    <span data-gauge-index="13"></span>
    <span data-gauge-index="14"></span>
    <span data-gauge-index="15"></span>

    <span data-gauge-index="16"></span>
    <span data-gauge-index="17"></span>
    <span data-gauge-index="18"></span>
    <span data-gauge-index="19"></span>

  </div>

</div>

<div
  id="sasoiActionMessage"
  class="sasoi-action-message"
></div>

<div
  id="sasoiJudgementDisplay"
  class="sasoi-judgement-display"
>
</div>

<!-- =================================
     誘いの名人 一時停止ボタン
     ================================= -->

<button
id="sasoiPauseBtn"
type="button"

>

Ⅱ</button>


<button
  id="sasoiRestartBtn"
  type="button"
>
  リトライ
</button>

<!-- =================================
     累計釣果表示
================================= -->

<div
  id="sasoiTotalCatchDisplay"
  class="sasoi-total-catch-display"
>

  <!-- =================================
       ワカサギ外し
  ================================= -->

  <div
    class="sasoi-wakasagi-hazushi"
  >


<div
  class="sasoi-wakasagi-hazushi-arm"
></div>

<div
  class="sasoi-wakasagi-hazushi-base"
></div>


  </div>

  <!-- =================================
       累計釣果数
  ================================= -->

<span
id="sasoiTotalCatchCount"
class="sasoi-total-catch-count"

>


0


  </span>

<span
class="sasoi-total-catch-unit"

>


匹


  </span>

</div>

<!-- =================================
     釣果ハイスコア表示
     累計釣果ケースの右隣
================================= -->

<div
  id="sasoiCatchHighScoreDisplay"
  class="sasoi-catch-highscore-display"
>

<span
class="sasoi-catch-highscore-label"

>


HIGH


  </span>

<span
id="sasoiCatchHighScoreCount"
class="sasoi-catch-highscore-count"

>


0


  </span>

<span
class="sasoi-catch-highscore-unit"

>


匹


  </span>

</div>


  <button
  class="sasoi-back-btn"
  id="sasoiBackBtn">

  戻る

  </button>

<!-- ドーム船の縁 -->

<div class="sasoi-edge top"></div>

<!-- 中央ライン -->

<div class="sasoi-center-line"></div>

<!-- ドーム船の縁 -->

<div class="sasoi-edge bottom"></div>

<!-- 電動リール周り -->

<div class="sasoi-black"></div>

<!-- =================================
     踏ん張りレッグ
     たたき台とリール本体の間
================================= -->

<div class="sasoi-reel-leg"></div>

<div class="sasoi-rod">

  <!-- 左右から押せるサイドボタン -->

  <div class="sasoi-side-button sasoi-side-button-left"></div>
  <div class="sasoi-side-button sasoi-side-button-right"></div>

  <div class="sasoi-tip"></div>

  <div class="sasoi-line"></div>

  <div class="sasoi-weight">


<div class="sasoi-spool">

  <span class="sasoi-line-stop stop-12"></span>

  <span class="sasoi-line-stop stop-4"></span>

  <span class="sasoi-line-stop stop-8"></span>

</div>

<div class="sasoi-display">
  88
</div>

<div class="sasoi-button"></div>
<div class="sasoi-button sasoi-button-second"></div>

<div class="sasoi-label">
  <span class="tokdot-name">
    <span class="tokdot-dot">.</span>D
  </span>
</div>


  </div>
</div>

<!-- 電動リール周り -->

<div class="sasoi-horizontal top"></div>

<div class="sasoi-horizontal bottom"></div>

<div 
class="sasoi-flow"
id="sasoiFlow">

</div>


<div
class="sasoi-touch"
id="sasoiTouch">

  ○

</div>


<!-- ======================= 譜面選択画面へ戻る確認モーダル　======================= -->

<div
  id="sasoiBackConfirmModal"
  class="sasoi-back-confirm-modal"
>

  <div
    class="sasoi-back-confirm-panel"
  >

    <div
      class="sasoi-back-confirm-title"
    >
      譜面選択へ戻りますか？
    </div>


    <div
      class="sasoi-back-confirm-message"
    >
      現在のプレイは終了します。
    </div>


    <div
      class="sasoi-back-confirm-buttons"
    >

      <button
        type="button"
        id="sasoiBackConfirmCancel"
        class="sasoi-back-confirm-button cancel"
      >
        続ける
      </button>


      <button
        type="button"
        id="sasoiBackConfirmOK"
        class="sasoi-back-confirm-button ok"
      >
        戻る
      </button>

    </div>

  </div>

</div>

<!-- ======================= 譜面選択画面へ戻る確認モーダル　======================= -->

<!-- ======================= ハイスコアリセット確認モーダル　======================= -->

<div
  id="sasoiHighScoreResetModal"
  class="sasoi-highscore-reset-modal"
>

  <div
    class="sasoi-highscore-reset-panel"
  >

    <!-- タイトル -->

    <div
      class="sasoi-highscore-reset-title"
    >
      ハイスコアをリセット
    </div>


    <!-- 説明 -->

    <div
      class="sasoi-highscore-reset-message"
    >
      興味ゲージハイスコアを0に戻しますか？
    </div>


    <!-- ボタン -->

    <div
      class="sasoi-highscore-reset-buttons"
    >

      <!-- 続ける -->

      <button
        id="sasoiHighScoreResetCancel"
        class="sasoi-highscore-reset-button cancel"
      >
        続ける
      </button>


      <!-- リセット -->

      <button
        id="sasoiHighScoreResetOK"
        class="sasoi-highscore-reset-button ok"
      >
        リセット
      </button>

    </div>

  </div>

</div>

<!-- ======================= ハイスコアリセット確認モーダル　======================= -->

<!-- ======================= 釣果HIGHリセット確認モーダル ======================= -->

<div
  id="sasoiCatchHighScoreResetModal"
  class="sasoi-highscore-reset-modal"
>

  <div
    class="sasoi-highscore-reset-panel"
  >


<!-- タイトル -->

<div
  class="sasoi-highscore-reset-title"
>
  ハイスコアをリセット
</div>


<!-- 説明 -->

<div
  class="sasoi-highscore-reset-message"
>
  釣果ハイスコアを0に戻しますか？
</div>


<!-- ボタン -->

<div
  class="sasoi-highscore-reset-buttons"
>

  <!-- 続ける -->

  <button
    id="sasoiCatchHighScoreResetCancel"
    class="sasoi-highscore-reset-button cancel"
  >
    続ける
  </button>


  <!-- リセット -->

  <button
    id="sasoiCatchHighScoreResetOK"
    class="sasoi-highscore-reset-button ok"
  >
    リセット
  </button>

</div>


  </div>

</div>

<!-- ======================= 釣果HIGHリセット確認モーダル ======================= -->

`;


// ------------------------------------
// メニューの譜面名を更新
// ------------------------------------

// メニュー生成後にIDから復元。未保存・廃止済みの誘技は先頭のまま。
let savedScoreId;
try{
  savedScoreId = biteStore.getItem(sasoiSelectionKey);
}catch(error){
  console.warn("前回の誘技を読み込めませんでした", error);
}
if(savedScoreId){
  const savedIndex = sasoiScoreList.findIndex(score => score.id === savedScoreId);
  if(savedIndex >= 0) setSasoiSelectedScore(savedIndex);
}

updateSasoiScoreSelectDisplay();

// ==========================================
// ゲーム画面
// 選択中の譜面表示を反映
// ==========================================

updateSasoiGameScoreDisplay();


// ------------------------------------
// ハイスコアを更新
// ------------------------------------

updateSasoiGaugeHighScoreDisplay();

// ==========================================
// 譜面選択
// ▲▼による上下スライド
// ==========================================


// ==========================================
// 譜面を変更する共通処理
// ==========================================
//
// direction
//
// "up"
//   ▲を押したとき
//   現在の譜面が下へ抜け、
//   前の譜面が上から入る
//
// "down"
//   ▼を押したとき
//   現在の譜面が上へ抜け、
//   次の譜面が下から入る
//
// ==========================================

// 今回クリアして戻った時だけ押印。途中で操作したら自動選択を取り消す。
function showSasoiMenuRelease(release){
  if(!release) return;
  const title = document.getElementById("sasoiDebugCommandArea");
  const notice = document.createElement("div");
  notice.className = "sasoi-unlock-message show is-release sasoi-menu-release";
  notice.textContent = release.releaseMessage;
  notice.style.top = (title.offsetTop + title.offsetHeight / 2) + "px";
  function dismiss(){
    document.removeEventListener("pointerdown", dismiss, true);
    document.removeEventListener("click", dismiss, true);
    notice.remove();
  }
  notice.addEventListener("animationend", dismiss, {once:true});
  document.addEventListener("pointerdown", dismiss, true);
  document.addEventListener("click", dismiss, true);
  title.after(notice);
}

function playSasoiMenuClear(release){
  const stamp = document.getElementById("sasoiScoreSelectClear");
  const text = document.querySelector(".sasoi-score-select-text");
  if(!stamp?.classList.contains("show") || !text || !stamp.animate ||
     window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    showSasoiMenuRelease(release);
    return;
  }

  const target = release ? sasoiScoreList.findIndex(score => score.id === release.nextScoreId) : sasoiSelectedScoreIndex + 1;
  const session = sasoiPlaySessionId;
  const index = sasoiSelectedScoreIndex;
  stamp.style.animation = "none";
  stamp.style.transition = "none";
  const cover = playSasoiWoodStamp(stamp, true);
  let slide, mark, stopped = false;
  function stop(){
    stopped = true;
    document.removeEventListener("pointerdown", stop, true);
    document.removeEventListener("click", stop, true);
    cover.remove();
    slide?.cancel();
    mark?.cancel();
    stamp.style.animation = "";
    stamp.style.transition = "";
  }
  document.addEventListener("pointerdown", stop, true);
  document.addEventListener("click", stop, true);
  cover.addEventListener("sasoi-stamp-ended", () => {
    if(session !== sasoiPlaySessionId) return stop();
    if(target <= index || target >= sasoiScoreList.length){
      stop();
      showSasoiMenuRelease(release);
      return;
    }
    advance(index);
  }, {once:true});

  function advance(current){
    const next = current + 1;
    const first = current === index;
    const out = {delay:first ? 450 : 240, duration:first ? 420 : 160, easing:"ease-in", fill:"forwards"};
    mark = stamp.animate([{translate:"0 0",opacity:1},{translate:"0 -18px",opacity:0}], out);
    slide = text.animate([{translate:"0 0",opacity:1},{translate:"0 -18px",opacity:0}], out);
    slide.onfinish = () => {
      if(stopped || session !== sasoiPlaySessionId || current !== sasoiSelectedScoreIndex ||
         !text.getClientRects().length) return stop();
      setSasoiSelectedScore(next);
      updateSasoiScoreSelectDisplay();
      updateSasoiGaugeHighScoreDisplay();
      updateSasoiGameScoreDisplay();
      const enter = [{translate:"0 18px",opacity:0},{translate:"0 0",opacity:1}];
      const timing = {duration:next === target ? 560 : 220, easing:"ease-out"};
      slide.cancel();
      mark.cancel();
      slide = text.animate(enter, timing);
      if(stamp.classList.contains("show")) mark = stamp.animate(enter, timing);
      slide.onfinish = () => {
        if(stopped || session !== sasoiPlaySessionId || next !== sasoiSelectedScoreIndex ||
           !text.getClientRects().length) return stop();
        if(next < target) return advance(next);
        stop();
        showSasoiMenuRelease(release);
      };
    };
  }
}

function changeSasoiScore(
  direction
){

  // ----------------------------------------
  // 譜面が1つしかない場合
  // ----------------------------------------

  if(
    sasoiScoreList.length <= 1
  ){

    return;

  }


  // ----------------------------------------
  // アニメーション対象
  // ----------------------------------------

  const selectText =
    document.querySelector(
      ".sasoi-score-select-text"
    );


  if(!selectText){

    return;

  }


  // ----------------------------------------
  // 現在位置を保存
  // ----------------------------------------

  const currentIndex =
    sasoiSelectedScoreIndex;


  // ----------------------------------------
  // 次の位置を計算
  // ----------------------------------------

  let nextIndex;


  if(
    direction === "up"
  ){

    nextIndex =
      currentIndex - 1;


    // --------------------------------------
    // 先頭より上へ行ったら最後へ
    // --------------------------------------

    if(
      nextIndex < 0
    ){

      nextIndex =
        sasoiScoreList.length - 1;

    }

  }else{

    nextIndex =
      currentIndex + 1;


    // --------------------------------------
    // 最後より下へ行ったら最初へ
    // --------------------------------------

    if(
      nextIndex >=
      sasoiScoreList.length
    ){

      nextIndex = 0;

    }

  }


  // 選択表示が切り替わる220msの間に次の背景を準備する。
  prepareSasoiBackgrounds(nextIndex);

  // ----------------------------------------
  // 現在のアニメーションを解除
  // ----------------------------------------

  selectText.classList.remove(
    "is-selected",
    "slide-out-up",
    "slide-in-from-down",
    "slide-out-down",
    "slide-in-from-up"
  );


  // ----------------------------------------
  // ブラウザに状態を反映
  // ----------------------------------------

  void selectText.offsetWidth;


  // ----------------------------------------
  // 現在の譜面を抜けさせる
  // ----------------------------------------

  if(
    direction === "down"
  ){

    // ▼
    // 現在の譜面 → 上へ

    selectText.classList.add(
      "slide-out-up"
    );

  }else{

    // ▲
    // 現在の譜面 → 下へ

    selectText.classList.add(
      "slide-out-down"
    );

  }


  // ----------------------------------------
  // アニメーション終了後
  // 新しい譜面へ変更
  // ----------------------------------------

  setTimeout(
    function(){

      // ------------------------------------
      // 譜面番号を変更
      // ------------------------------------

setSasoiSelectedScore(nextIndex);

      // ------------------------------------
      // 表示更新
      // ------------------------------------

      updateSasoiScoreSelectDisplay();

  // ------------------------------------
  // 譜面別ハイスコア表示更新
  // ------------------------------------

  updateSasoiGaugeHighScoreDisplay();


      // ------------------------------------
      // ゲーム画面も更新
      // ------------------------------------
      //
      // 現在はゲーム開始前なので
      // 表示だけ更新しておく。
      //
      // ------------------------------------

      updateSasoiGameScoreDisplay();


      // ------------------------------------
      // 新しい譜面を
      // 反対側から入れる
      // ------------------------------------

      selectText.classList.remove(
        "slide-out-up",
        "slide-out-down",
        "slide-in-from-down",
        "slide-in-from-up",
        "is-selected"
      );


      void selectText.offsetWidth;


      if(
        direction === "down"
      ){

        // ▼
        // 下から新しい譜面が入る

        selectText.classList.add(
          "slide-in-from-down"
        );

      }else{

        // ▲
        // 上から新しい譜面が入る

        selectText.classList.add(
          "slide-in-from-up"
        );

      }


      // ------------------------------------
      // 選択中状態
      // ------------------------------------

      selectText.classList.add(
        "is-selected"
      );


      // ------------------------------------
      // デバッグ
      // ------------------------------------

      const selectedScore =
        getSelectedSasoiScore();


      console.log(
        "譜面選択変更",
        selectedScore.number,
        selectedScore.title
      );

    },
    220
  );

}


// ==========================================
// ▲ボタン
// 前の譜面へ
// ==========================================

const scoreSelectUp =
  document.getElementById(
    "sasoiScoreSelectUp"
  );


if(scoreSelectUp){

  scoreSelectUp.addEventListener(
    "click",
    function(event){

      // ------------------------------------
      // 親要素へのクリック伝播を停止
      // ------------------------------------

      event.stopPropagation();


      // ------------------------------------
      // 前の譜面へ
      // ------------------------------------

      changeSasoiScore(
        "up"
      );

    }
  );

}


// ==========================================
// ▼ボタン
// 次の譜面へ
// ==========================================

const scoreSelectDown =
  document.getElementById(
    "sasoiScoreSelectDown"
  );


if(scoreSelectDown){

  scoreSelectDown.addEventListener(
    "click",
    function(event){

      // ------------------------------------
      // 親要素へのクリック伝播を停止
      // ------------------------------------

      event.stopPropagation();


      // ------------------------------------
      // 次の譜面へ
      // ------------------------------------

      changeSasoiScore(
        "down"
      );

    }
  );

}


// ==========================================
// 譜面選択部分
// タップ＋上下スワイプ対応
// ==========================================
//
// タップ
//   → 次の譜面
//
// 上へスワイプ
//   → 次の譜面
//
// 下へスワイプ
//   → 前の譜面
//
// ▲▼ボタンは既存処理をそのまま使用
// ==========================================

const scoreSelectElement =
  document.getElementById(
    "sasoiScoreSelect"
  );


if(scoreSelectElement){

  // ----------------------------------------
  // スワイプ判定用
  // ----------------------------------------

  let sasoiTouchStartX =
    0;

  let sasoiTouchStartY =
    0;

  let sasoiTouchEndX =
    0;

  let sasoiTouchEndY =
    0;

let sasoiWheelLock =
  false;

  // ----------------------------------------
  // スワイプと判定する最低移動距離
  // ----------------------------------------

  const SASOI_SWIPE_THRESHOLD =
    30;


  // ----------------------------------------
  // 指を置いた瞬間
  // ----------------------------------------

  scoreSelectElement.addEventListener(
    "touchstart",
    function(event){

      const touch =
        event.changedTouches[0];


      sasoiTouchStartX =
        soloAxes.x(touch);

      sasoiTouchStartY =
        soloAxes.y(touch);

      sasoiTouchEndX =
        soloAxes.x(touch);

      sasoiTouchEndY =
        soloAxes.y(touch);

    },
    {
      passive:true
    }
  );


  // ----------------------------------------
  // 指を離した瞬間
  // ----------------------------------------

  scoreSelectElement.addEventListener(
    "touchend",
    function(event){

      const touch =
        event.changedTouches[0];


      sasoiTouchEndX =
        soloAxes.x(touch);

      sasoiTouchEndY =
        soloAxes.y(touch);


      // --------------------------------------
      // X方向・Y方向の移動量
      // --------------------------------------

      const differenceX =
        sasoiTouchEndX -
        sasoiTouchStartX;


      const differenceY =
        sasoiTouchEndY -
        sasoiTouchStartY;


      const absX =
        Math.abs(
          differenceX
        );


      const absY =
        Math.abs(
          differenceY
        );


      // --------------------------------------
      // 上下スワイプ判定
      //
      // 横移動より縦移動が大きい場合だけ
      // 上下スワイプとして扱う
      // --------------------------------------

      if(
        absY >=
        SASOI_SWIPE_THRESHOLD &&
        absY >
        absX
      ){

        // ------------------------------------
        // 上へスワイプ
        // ------------------------------------

        if(
          differenceY < 0
        ){

          console.log(
            "譜面スワイプ：上"
          );


          changeSasoiScore(
            "down"
          );

        }


        // ------------------------------------
        // 下へスワイプ
        // ------------------------------------

        else{

          console.log(
            "譜面スワイプ：下"
          );


          changeSasoiScore(
            "up"
          );

        }


        // ------------------------------------
        // スワイプとして処理したので
        // クリックイベントを抑制
        // ------------------------------------

        scoreSelectElement.dataset.swiped =
          "1";


        setTimeout(
          function(){

            scoreSelectElement.dataset.swiped =
              "0";

          },
          50
        );


        return;

      }

    },
    {
      passive:true
    }
  );


  // ----------------------------------------
  // タップ
  // ----------------------------------------

  scoreSelectElement.addEventListener(
    "click",
    function(){

      // --------------------------------------
      // スワイプ直後なら
      // タップ処理を行わない
      // --------------------------------------

      if(
        scoreSelectElement.dataset.swiped ===
        "1"
      ){

        return;

      }


      // --------------------------------------
      // 通常タップ
      // 次の譜面へ
      // --------------------------------------

      console.log(
        "譜面タップ：次の譜面"
      );


      changeSasoiScore(
        "down"
      );

    }
  );

  // ========================================
  // マウスホイール
  // 上下スクロールで譜面切り替え
  // ========================================

scoreSelectElement.addEventListener(
  "wheel",
  function(event){

    event.preventDefault();


    // --------------------------------------
    // アニメーション中は無視
    // --------------------------------------

    if(
      sasoiWheelLock
    ){

      return;

    }


    // --------------------------------------
    // ホイール操作をロック
    // --------------------------------------

    sasoiWheelLock =
      true;


    // --------------------------------------
    // 下へスクロール
    // → 次の譜面
    // --------------------------------------

    if(
      event.deltaY > 0
    ){

      console.log(
        "譜面ホイール：下"
      );


      changeSasoiScore(
        "down"
      );

    }


    // --------------------------------------
    // 上へスクロール
    // → 前の譜面
    // --------------------------------------

    else if(
      event.deltaY < 0
    ){

      console.log(
        "譜面ホイール：上"
      );


      changeSasoiScore(
        "up"
      );

    }


    // --------------------------------------
    // 譜面切り替えアニメーションに合わせて解除
    // --------------------------------------

    setTimeout(
      function(){

        sasoiWheelLock =
          false;

      },
      250
    );

  },
  {
    passive:false
  }
);

}


// 帯の再生位置に合わせて、判定前に表示対象を更新する。
function updateSasoiTrack(frameTime){
  const track = sasoiTrack;
  if(!track || sasoiPaused) return;

  const strip = track.element;
  if(track.animation){
    track.elapsed = track.animation.currentTime ?? 0;
  }else{
    // Web Animations API がない環境では従来の移動方式を維持。
    if(track.frameTime !== null){
      track.elapsed += frameTime - track.frameTime;
    }
    track.frameTime = frameTime;
    const x = 310 - track.elapsed * SASOI_PX_PER_MS;
    strip.style.transform = "translateX(" + x + "px)";
  }

  // 表示順に、従来の終点（-40px）を過ぎた音符だけ外す。
  while(strip.firstElementChild &&
        track.elapsed >= Number(strip.firstElementChild.dataset.exitTime)){
    strip.firstElementChild.remove();
  }

  if(sasoiIndex < track.entries.length &&
     track.entries[sasoiIndex].time <= track.elapsed){
    playNextSasoiNote(sasoiPlaySessionId);
  }
}
// -------------------------------
// 次の譜面表示
// -------------------------------

function playNextSasoiNote(
sessionId
){

// =================================
// プレイセッション確認
// =================================
//
// リトライ前の古い譜面タイマーが
// 後から実行されても、
// 新しいプレイには混ざらないようにする。
//
// =================================

if(
sessionId !==
undefined &&
sessionId !==
sasoiPlaySessionId
){

console.log(
"🎵 古い譜面タイマーを無効化"
);

return;

}

// =================================
// 譜面終了
// =================================

if(
sasoiIndex >=
sasoiScore.length
){
sasoiTrack?.animation?.cancel();
if(sasoiTrack) sasoiTrack.element.remove();
sasoiTrack = null;

console.log(
"譜面終了"
);

// =================================
// 組み合わせ譜面の場合
// =================================
//
// まだ次の譜面が存在する場合は、
// ここではプレイ全体を終了しない。
//
// 興味ゲージだけリセットし、
// 釣果は維持したまま次の譜面へ進む。
//
// =================================

if(
sasoiCombinedPlay
){


const hasNextCombinedChart =
  transitionToNextSasoiCombinedChart();


if(
  hasNextCombinedChart
){

  console.log(
    "[Sasoi] 組み合わせ譜面：中間譜面終了"
  );


  console.log(
    "[Sasoi] 次の譜面タイトルを表示します"
  );


  // ---------------------------------
  // 次の譜面を取得
  // ---------------------------------

  const nextCombinedChart =
    sasoiCombinedCharts[
      sasoiCombinedChartIndex
    ];


  // ---------------------------------
  // 次の譜面が正しいデータか確認
  // ---------------------------------

  if(
    !Array.isArray(
      nextCombinedChart
    ) ||
    nextCombinedChart.length === 0
  ){

    console.error(
      "[Sasoi] 次の組み合わせ譜面が見つかりません",
      nextCombinedChart
    );


    // 異常時は安全にプレイ終了
    sasoiCombinedPlay =
      false;


    stopSasoiCheck();

    return;

  }


  // ---------------------------------
  // 次の譜面をセット
  // ---------------------------------

  sasoiScore =
    nextCombinedChart;


  // ---------------------------------
  // 譜面位置を先頭へ戻す
  // ---------------------------------

  sasoiIndex =
    0;

updateSasoiChartProgressFromScore();


  console.log(
    "[Sasoi] 次の譜面をセットしました",
    "index =",
    sasoiCombinedChartIndex,
    "catch total =",
    sasoiTotalCatchCount,
    "catch current =",
    sasoiCurrentCatchCount
  );


  // =================================
  // ◎ 次の通常譜面情報を取得
  // =================================

  const selectedCombinedScore =
    getSelectedSasoiScore();


  if(
    !selectedCombinedScore ||
    !Array.isArray(
      selectedCombinedScore.charts
    )
  ){

    console.error(
      "[Sasoi] 組み合わせ譜面情報を取得できません"
    );


    sasoiCombinedPlay =
      false;


    stopSasoiCheck();

    return;

  }


  const nextChartId =
    selectedCombinedScore.charts[
      sasoiCombinedChartIndex
    ];


  const nextChartData =
    getSasoiScoreById(
      nextChartId
    );


  if(
    !nextChartData
  ){

    console.error(
      "[Sasoi] 次の通常譜面データが見つかりません",
      nextChartId
    );


    sasoiCombinedPlay =
      false;


    stopSasoiCheck();

    return;

  }


  // =================================
  // ◎ ゲーム画面の譜面表示を
  //    次の通常譜面へ変更
  // =================================

  const numberDisplay =
    document.getElementById(
      "sasoiGameScoreNumber"
    );


  const titleDisplay =
    document.getElementById(
      "sasoiGameScoreTitle"
    );


  if(
    numberDisplay
  ){

    numberDisplay.textContent =
      nextChartData.number;

  }


  if(
    titleDisplay
  ){

    titleDisplay.textContent =
      nextChartData.title;

  }


  console.log(
    "🎣 次の通常譜面タイトル表示"
  );


  console.log(
    "譜面番号:",
    nextChartData.number
  );


  console.log(
    "譜面タイトル:",
    nextChartData.title
  );


  // =================================
  // ◎ 次の譜面タイトルを中央表示
  // =================================
  //
  // CSSアニメーションの
  // animationendを待ってから
  // 次の譜面を開始する。
  //
  // =================================

  showSasoiScoreTitleAnimation(
    function(){

      // ---------------------------------
      // プレイ中でなければ開始しない
      // ---------------------------------

      if(
        !sasoiPlaying
      ){

        return;

      }


      // ---------------------------------
      // セッション確認
      // ---------------------------------

      if(
        sessionId !==
        undefined &&
        sessionId !==
        sasoiPlaySessionId
      ){

        console.log(
          "🎵 次の譜面開始前：古いセッションを無効化"
        );

        return;

      }


      // ---------------------------------
      // 右上の譜面番号＋タイトルを表示
      // ---------------------------------

      const cornerName =
        document.querySelector(
          ".sasoi-score-name"
        );


      if(
        cornerName
      ){

        cornerName.classList.add(
          "is-visible"
        );


        console.log(
          "🎣 次の譜面：右上表示開始"
        );

      }
      else{

        console.log(
          "🎣 次の譜面：右上表示失敗"
        );

      }


      // ---------------------------------
      // 次の譜面開始
      // ---------------------------------

console.log( "🎵 次の組み合わせ譜面を開始します" );

// =================================
// ◎ 組み合わせ譜面
// 判定表示10秒後自動消去開始
// =================================

startSasoiCombinedJudgementHideTimer();

playNextSasoiNote( sasoiPlaySessionId );

    },
    nextChartData
  );


  return;

}


// ---------------------------------
// ここまで来た場合
// ---------------------------------
//
// 組み合わせ譜面ではあるが、
// 次の譜面が存在しない。
//
// つまり、組み合わせ譜面全体が
// 最後まで終了した。
//
// ここから下で最終判定を行う。
//
// ---------------------------------

console.log(
  "[Sasoi] 組み合わせ譜面：全譜面終了"
);


}

// =================================
// 最終判定
// =================================

if(
sasoiFishOn
){


console.log(
  "魚が掛かった状態で譜面終了"
);


// ---------------------------------
// 釣れたことを確定
// ---------------------------------

console.log(
  "釣れた！"
);


// 魚が掛かった状態を維持
sasoiFishOn =
  true;


sasoiDebugText.fish =
  "ON";


updateSasoiDebug();


// ---------------------------------
// 釣れたメッセージ
// ---------------------------------

if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "釣れました！"
  );

}


}

else{


console.log(
  "魚なしで終了"
);


}

console.log(
"誘い判定終了"
);

// ---------------------------------
// 組み合わせ譜面モード終了
// ---------------------------------

if(
sasoiCombinedPlay
){


sasoiCombinedPlay =
  false;


console.log(
  "[Sasoi] 組み合わせ譜面モードを終了しました"
);


}

// ---------------------------------
// 判定停止
// ---------------------------------

// 一時停止ボタンの自動消去タイマーを解除
if(
sasoiPauseButtonHideTimer
){

clearTimeout(
sasoiPauseButtonHideTimer
);

sasoiPauseButtonHideTimer =
null;

}

// 一時停止ボタンを強制的に非表示
const pauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
pauseButton
){

pauseButton.style.display =
"none";

}

stopSasoiCheck();

return;

}

// 最初の音符を基準に、表示前に全音符の相対位置を確定する。
if(sasoiIndex === 0){
  const flow = document.getElementById("sasoiFlow");
  if(!flow) return;

  const origin = sasoiScore[0].time;
  const entries = sasoiScore.map(note => {
    const time = note.time - origin;
    return {time, left: time * SASOI_PX_PER_MS};
  });
  const element = document.createElement("div");
  element.style.position = "absolute";
  element.style.transform = "translateX(310px)";
  flow.replaceChildren(element);
  // 表示と判定で同じ時計を使う。最終音符が画面を抜けるまで等速移動。
  const duration = entries[entries.length - 1].time + SASOI_NOTE_DURATION;
  const endX = 310 - duration * SASOI_PX_PER_MS;
  const animation = typeof element.animate === "function"
    ? element.animate([
        {transform:"translateX(310px)"},
        {transform:"translateX(" + endX + "px)"}
      ], {duration, easing:"linear", fill:"forwards"})
    : null;
  if(sasoiPaused && animation) animation.pause();
  sasoiTrack = {element, entries, animation, elapsed:0, frameTime:null,
    inputSince:performance.now()};
}

const track = sasoiTrack;
if(!track) return;

// 未来の音符は判定対象に入れない。描画が遅れても帯上の位置は固定。
while(sasoiIndex < sasoiScore.length){
  const entry = track.entries[sasoiIndex];
  if(entry.time > track.elapsed) return;
  if(track.elapsed < entry.time + SASOI_NOTE_DURATION){
    createSasoiNote(sasoiScore[sasoiIndex], entry);
  }
  sasoiIndex++;
}

// 最終音符の後は従来どおり3秒で終了判定・次の譜面へ。
const nextDelay = 3000;

// ---------------------------------
// 譜面終了タイマー
// ---------------------------------
//
// 現在のプレイセッションIDを
// タイマーへ渡す。
//
// リトライ後に古いタイマーが
// 万一実行されても、
// セッションIDが違えば停止する。
//
// =================================

const currentSessionId =
sasoiPlaySessionId;

// =================================
// ◎ 一時停止用タイマー情報を保存
// =================================

sasoiPlayTimerStartedAt =
Date.now();

sasoiPlayTimerDelay =
nextDelay;

sasoiPlayTimerRemaining =
null;

sasoiPlayTimer =
setTimeout(
function(){


  // ---------------------------------
  // タイマー実行時に
  // 一時停止中なら進めない
  // ---------------------------------

  if(
    sasoiPaused
  ){

    return;

  }


  // ---------------------------------
  // タイマー情報をリセット
  // ---------------------------------

  sasoiPlayTimer =
    null;

  sasoiPlayTimerStartedAt =
    null;

  sasoiPlayTimerDelay =
    null;


  // ---------------------------------
  // 次の音符
  // ---------------------------------

  playNextSasoiNote(
    currentSessionId
  );

},
nextDelay


);


}

window.playNextSasoiNote = playNextSasoiNote;

// -------------------------------
// デバッグ表示用
// -------------------------------



function updateSasoiDebug(){


if(!SASOI_DEBUG_MODE){

  return;

}


const debug =
document.getElementById(
"sasoiDebug"
);


if(!debug){

  return;

}


debug.innerText =

"P:"
+
sasoiDebugText.player

+
"   N:"
+
sasoiDebugText.note

+
"   S:"
+
sasoiDebugText.stop

+
"   F:"
+
sasoiDebugText.fish;


}


// -------------------------------
// 音符生成
// -------------------------------

function createSasoiNote(note, entry){

if(SASOI_DEBUG_MODE){

sasoiDebugText.note =
note.type.toUpperCase();

updateSasoiDebug();

}


const span =
document.createElement("span");

// =================================
// 音符情報を保存
// =================================

span.dataset.id =
note.id;

span.dataset.type =
note.type;

span.dataset.time =
note.time;

// =================================
// 誘名人判定
// =================================
//
// 現在選択中の譜面が
// 「誘名人」かどうかを確認する。
//
// =================================

let isYuumeijin =
false;

const selectedScore =
getSelectedSasoiScore();

if(
selectedScore &&
selectedScore.number ===
"誘名人"
){

isYuumeijin =
true;

}

// =================================
// 誘名人：最後の
// 「●―――◎」パターン判定
// =================================
//
// 譜面によって「―」の数が違っても
// 自動的に最後のパターンを探す。
//
// 表示するもの
//
// ● ―
//
// 隠すもの
//
//   ― ― ◎
//
// ※ 音符自体は削除しない。
//    アニメーション・判定は通常通り動く。
//
// =================================

let hideYuumeijinTail =
false;

if(
isYuumeijin &&
Array.isArray(
sasoiScore
)
&&
sasoiScore.length > 0
){

// ---------------------------------
// 最後の bite を探す
// ---------------------------------

let biteIndex =
-1;

for(
let i =
sasoiScore.length - 1;
i >= 0;
i--
){

if(
sasoiScore[i].type ===
"bite"
){

biteIndex =
i;

break;

}

}

// ---------------------------------
// 最後の bite が見つかった場合
// ---------------------------------

if(
biteIndex >= 0
){

// ---------------------------------
// bite の直前から
// hold を逆方向に探す
// ---------------------------------

let holdStartIndex =
biteIndex - 1;

while(
holdStartIndex >= 0 &&
sasoiScore[
holdStartIndex
].type ===
"hold"
){

holdStartIndex--;

}

// ---------------------------------
// hold の直前が press なら
// 「●―――◎」パターンと判断
// ---------------------------------

if(
holdStartIndex >= 0 &&
sasoiScore[
holdStartIndex
].type ===
"press"
){

const pressIndex =
holdStartIndex;

// ---------------------------------
// ●の直後の最初の―は表示。
// それより後ろは非表示。
// ---------------------------------

const firstHoldIndex =
pressIndex + 1;

const noteIndex =
sasoiScore.indexOf(
note
);

// ---------------------------------
// 現在の音符が
// 2個目以降のhold または biteなら
// 見た目だけ隠す。
// ---------------------------------

if(
noteIndex > firstHoldIndex &&
noteIndex <= biteIndex
){

hideYuumeijinTail =
true;

}

}

}

}

// =================================
// 種類判定
// =================================

if(note.type==="count"){

span.innerText =
note.value;

}

else if(note.type==="press"){

span.innerText =
"●";

}

else if(note.type==="hold"){

span.innerText =
"―";

}

else if(note.type==="release"){

span.innerText =
"○";

}

else if(note.type==="bite"){

span.innerText =
"◎";

}

// =================================
// 誘名人：最後の部分を視覚的に隠す
// =================================
//
// DOMから削除しない。
// CSSアニメーションもそのまま動かす。
//
// =================================

if(
hideYuumeijinTail
){

span.style.visibility =
"hidden";

}

// =================================
// 初期位置
// =================================

span.style.left = entry.left + "px";
span.dataset.exitTime = entry.time + SASOI_NOTE_DURATION;
span.dataset.hit = "false";
sasoiTrack.element.appendChild(span);

// =================================
// デバッグ
// =================================

if(SASOI_DEBUG_MODE) console.log(
"生成音符",
span.dataset.id,
span.dataset.type
);

}


// ==========================================
// 興味ゲージ
// ハイスコア取得
// ==========================================

function getSasoiGaugeHighScore(){

const storageKey =
getSasoiGaugeHighScoreStorageKey();

if(
!storageKey
){

return 0;

}

const savedHighScore =
biteStore.getItem(
storageKey
);

const highScore =
Number(savedHighScore);

if(
Number.isFinite(highScore) &&
highScore > 0
){

return highScore;

}

return 0;

}



// ==========================================
// 興味ゲージ
// ハイスコア表示更新
// ==========================================

function updateSasoiGaugeHighScoreDisplay(){

const highScoreNumber =
document.getElementById(
"sasoiGaugeHighScoreNumber"
);

if(
!highScoreNumber
){


return;


}

const highScore =
getSasoiGaugeHighScore();

// ---------------------------------
// 数字だけを更新
// ---------------------------------

highScoreNumber.textContent =
highScore;

}

window.updateSasoiGaugeHighScoreDisplay =
updateSasoiGaugeHighScoreDisplay;


// ==========================================
// 興味ゲージ
// ハイスコア更新
// ==========================================

function updateSasoiGaugeHighScore(
currentScore
){

const score =
Number(currentScore);

// ----------------------------------------
// 数値ではない場合
// ----------------------------------------

if(
!Number.isFinite(score)
){

return;

}

// ----------------------------------------
// 現在の譜面用
// ハイスコア保存キーを取得
// ----------------------------------------

const storageKey =
getSasoiGaugeHighScoreStorageKey();

if(
!storageKey
){

return;

}

// ----------------------------------------
// 現在の譜面のハイスコアを取得
// ----------------------------------------

const highScore =
getSasoiGaugeHighScore();

// ----------------------------------------
// ハイスコア更新
// ----------------------------------------

if(
score > highScore
){

if (!biteStore.setItem(
  storageKey,
  String(score)
)) return;

}

// ----------------------------------------
// 表示更新
// ----------------------------------------

updateSasoiGaugeHighScoreDisplay();

}


// ==========================================
// ハイスコア
// ダブルクリックで0にリセット
// ==========================================

function initSasoiGaugeHighScoreReset(){

  const highScoreDisplay =
    document.getElementById(
      "sasoiGaugeHighScore"
    );


  if(
    !highScoreDisplay
  ){

    console.log(
      "ハイスコア表示が見つかりません"
    );

    return;

  }


  // ----------------------------------------
  // 二重登録防止
  // ----------------------------------------

  if(
    highScoreDisplay.dataset.resetReady ===
    "true"
  ){

    return;

  }


  highScoreDisplay.dataset.resetReady =
    "true";


// ==========================================
// ハイスコア
// ダブルクリックで0にリセット
// ==========================================

let sasoiGaugeHighScoreClickTime =
  0;


// ----------------------------------------
// ハイスコア表示
// ----------------------------------------

highScoreDisplay.addEventListener(
  "click",
  function(event){

    event.preventDefault();

    event.stopPropagation();


    // --------------------------------------
    // 現在時刻
    // --------------------------------------

    const now =
      Date.now();


    // --------------------------------------
    // 前回クリックからの時間
    // --------------------------------------

    const clickInterval =
      now -
      sasoiGaugeHighScoreClickTime;


    console.log(
      "★ ハイスコアをクリックしました",
      "間隔:",
      clickInterval,
      "ms"
    );


    // --------------------------------------
    // ダブルクリック判定
    // --------------------------------------
    //
    // 500ms以内に2回クリックされたら
    // ダブルクリックと判定する。
    //
    // --------------------------------------

if(
  clickInterval > 0 &&
  clickInterval <= 500
){

  console.log(
    "★ ハイスコアのダブルクリックを検出"
  );


  // --------------------------------------
  // ハイスコアリセット確認モーダルを表示
  // --------------------------------------

  const modal =
    document.getElementById(
      "sasoiHighScoreResetModal"
    );


  if(
    modal
  ){

    modal.style.display =
      "flex";

  }


  // --------------------------------------
  // 次回クリック用にリセット
  // --------------------------------------

  sasoiGaugeHighScoreClickTime =
    0;


  return;

}


    // --------------------------------------
    // 今回のクリック時刻を保存
    // --------------------------------------

    sasoiGaugeHighScoreClickTime =
      now;

  }
);

}

// ==========================================
// ハイスコアリセット確認モーダル
// 「続ける」
// ==========================================

const sasoiHighScoreResetCancel =
  document.getElementById(
    "sasoiHighScoreResetCancel"
  );


if(
  sasoiHighScoreResetCancel
){

  sasoiHighScoreResetCancel.onclick =
    function(event){

      event.preventDefault();

      event.stopPropagation();


      const modal =
        document.getElementById(
          "sasoiHighScoreResetModal"
        );


      if(
        modal
      ){

        modal.style.display =
          "none";

      }


      console.log(
        "★ ハイスコアリセットをキャンセルしました"
      );

    };

}



// ==========================================
// ハイスコアリセット確認モーダル
// 「リセット」
// ==========================================

const sasoiHighScoreResetOK =
document.getElementById(
"sasoiHighScoreResetOK"
);

if(
sasoiHighScoreResetOK
){

sasoiHighScoreResetOK.onclick =
function(event){

  event.preventDefault();

  event.stopPropagation();


  // --------------------------------------
  // 現在の譜面用
  // ハイスコア保存キーを取得
  // --------------------------------------

  const storageKey =
    getSasoiGaugeHighScoreStorageKey();


  // --------------------------------------
  // 保存キーが取得できない場合
  // --------------------------------------

  if(
    !storageKey
  ){

    console.log(
      "★ ハイスコアリセット失敗：譜面情報を取得できません"
    );

    return;

  }


  // --------------------------------------
  // 現在の譜面のハイスコアを0にする
  // --------------------------------------

  if (!biteStore.setItem(
    storageKey,
    "0"
  )) return;


  // --------------------------------------
  // 表示を更新
  // --------------------------------------

  updateSasoiGaugeHighScoreDisplay();


  // --------------------------------------
  // モーダルを閉じる
  // --------------------------------------

  const modal =
    document.getElementById(
      "sasoiHighScoreResetModal"
    );


  if(
    modal
  ){

    modal.style.display =
      "none";

  }


  // --------------------------------------
  // 確認ログ
  // --------------------------------------

  console.log(
    "★ 現在の譜面のハイスコアを0にリセットしました",
    storageKey
  );

};

}

// ==========================================
// ハイスコアリセット確認モーダル
// モーダル外をタップしたら閉じる
// ==========================================

const sasoiHighScoreResetModal =
  document.getElementById(
    "sasoiHighScoreResetModal"
  );


const sasoiHighScoreResetPanel =
  document.querySelector(
    ".sasoi-highscore-reset-panel"
  );


if(
  sasoiHighScoreResetModal
){

  sasoiHighScoreResetModal.addEventListener(
    "click",
    function(event){

      // --------------------------------------
      // モーダル本体をタップした場合
      // --------------------------------------

      if(
        sasoiHighScoreResetPanel &&
        sasoiHighScoreResetPanel.contains(
          event.target
        )
      ){

        return;

      }


      // --------------------------------------
      // モーダル外
      // --------------------------------------

      sasoiHighScoreResetModal.style.display =
        "none";


      console.log(
        "★ ハイスコアリセットモーダルを閉じました"
      );

    }
  );

}

// =================================
// 誘い成功による興味ゲージ加算
// =================================
//
// 実際にユーザーが誘い操作を成功させた場合のみ
// 魚の興味ゲージを上げる。
//
// PERFECT / GOOD / BAD によって
// 加算量を変える。
// =================================

function addSasoiInterest(judgement){

  // ---------------------------------
  // 判定ごとの加算量
  // ---------------------------------

  let addValue =
    0;

  if(
    judgement === "PERFECT"
  ){

    addValue =
      10;

  }else if(
    judgement === "GOOD"
  ){

    addValue =
      6;

  }else if(
    judgement === "BAD"
  ){

    addValue =
      4;

  }else{

    addValue =
      0;

  }


  // ---------------------------------
  // MISSなどは加算しない
  // ---------------------------------

  if(
    addValue <= 0
  ){

    if(SASOI_DEBUG_MODE) console.log(
      "興味ゲージ加算なし",
      judgement
    );

    return;

  }


  // ---------------------------------
  // 興味ゲージ加算
  // ---------------------------------

  sasoiInterestGauge +=
    addValue;


  // ---------------------------------
  // ハイスコア更新
  // ---------------------------------

  updateSasoiGaugeHighScore(
    sasoiInterestGauge
  );


  // ---------------------------------
  // 20メモリ表示用の値
  // ---------------------------------
  //
  // 内部合計は200を超えてOK。
  // 画面上のゲージだけ200で止める。
  // ---------------------------------

  const gaugeDisplayValue =
    Math.min(
      sasoiInterestGauge,
      SASOI_INTEREST_MAX
    );


  const gaugeLevel =
    Math.ceil(
      gaugeDisplayValue / 10
    );


  // ---------------------------------
  // 加算値・合計値の表示
  // ---------------------------------

  const addDisplay =
    document.getElementById(
      "sasoiGaugeAdd"
    );

  const totalDisplay =
    document.getElementById(
      "sasoiGaugeTotal"
    );


  // ---------------------------------
  // 合計値は常時表示
  // ---------------------------------

  if(
    totalDisplay
  ){

    totalDisplay.textContent =
      sasoiInterestGauge;

  }


  // ---------------------------------
  // 今回の加算値を表示
  // ---------------------------------

  if(
    addDisplay
  ){

    addDisplay.textContent =
      "+" + addValue;


    // 前回のアニメーションを解除
    addDisplay.classList.remove(
      "show"
    );


    // アニメーションを再スタート
    void addDisplay.offsetWidth;


    addDisplay.classList.add(
      "show"
    );

  }


  // ---------------------------------
  // メモリ表示更新
  // ---------------------------------

  setSasoiGaugeLevel(
    gaugeLevel
  );


  // ---------------------------------
  // デバッグログ
  // ---------------------------------

  if(SASOI_DEBUG_MODE) console.log(
    "興味ゲージ上昇",
    "+" + addValue,
    judgement,
    "→",
    sasoiInterestGauge,
    "/",
    SASOI_INTEREST_MAX,
    "メモリ",
    gaugeLevel,
    "/ 20"
  );

}



// =================================
// 興味ゲージ
// メモリON/OFF制御
// =================================

function setSasoiGaugeLevel(level){

  /* ---------------------------------
     値を0～20に制限
  --------------------------------- */

  level =
    Math.max(
      0,
      Math.min(
        20,
        Math.floor(level)
      )
    );


  /* ---------------------------------
     通常12個を取得
  --------------------------------- */

  const normalTicks =
    Array.from(
      document.querySelectorAll(
        ".sasoi-gauge-normal span"
      )
    );


  /* ---------------------------------
     高さ16pxメモリ8個を取得
  --------------------------------- */

  const highTicks =
    Array.from(
      document.querySelectorAll(
        ".sasoi-gauge-high span"
      )
    );


  /* ---------------------------------
     20個を1つの配列にまとめる
  --------------------------------- */

  const allTicks =
    [
      ...normalTicks,
      ...highTicks
    ];


  /* ---------------------------------
     全メモリをOFF
  --------------------------------- */

  allTicks.forEach(
    tick => {

      tick.classList.remove(
        "gauge-on-blue",
        "gauge-on-green",
        "gauge-on-yellow",
        "gauge-on-orange",
        "gauge-on-red"
      );

    }
  );


  /* ---------------------------------
     右 → 左へON
  --------------------------------- */

  for(
    let i = 0;
    i < level;
    i++
  ){

    const tick =
      allTicks[i];


    if(!tick){
      continue;
    }


    /* -------------------------------
       1～4
       青
    ------------------------------- */

    if(i < 4){

      tick.classList.add(
        "gauge-on-blue"
      );

    }


    /* -------------------------------
       5～8
       緑
    ------------------------------- */

    else if(i < 8){

      tick.classList.add(
        "gauge-on-green"
      );

    }


    /* -------------------------------
       9～12
       黄色
    ------------------------------- */

    else if(i < 12){

      tick.classList.add(
        "gauge-on-yellow"
      );

    }


    /* -------------------------------
       13～16
       オレンジ
    ------------------------------- */

    else if(i < 16){

      tick.classList.add(
        "gauge-on-orange"
      );

    }


    /* -------------------------------
       17～20
       赤
    ------------------------------- */

    else{

      tick.classList.add(
        "gauge-on-red"
      );

    }

  }


  /* ---------------------------------
     魚の位置を更新
  --------------------------------- */

  updateSasoiGaugeFishPosition(
    allTicks,
    level
  );

}



 // =================================
 // 興味ゲージ
 // 魚アイコン位置更新
 // =================================
 //
 // 魚は「現在点灯している最後のメモリ」の
 // 中央に配置する。
 //
 // level 0  → allTicks[0]
 // level 1  → allTicks[0]
 // level 2  → allTicks[1]
 // ...
 // level 20 → allTicks[19]
 //
 // ピンチズームや親要素の scale による
 // 座標のずれを補正する。
 // =================================

function updateSasoiGaugeFishPosition(
  allTicks,
  level
){

  const fish =
    document.getElementById(
      "sasoiGaugeFish"
    );

  const gauge =
    document.querySelector(
      ".sasoi-interest-gauge"
    );

  if(
    !fish ||
    !gauge ||
    !allTicks ||
    allTicks.length === 0
  ){
    return;
  }

  /* ---------------------------------
     魚の位置に使用するメモリ
  --------------------------------- */

  let targetTick;

  if(level <= 0){

    // 0の場合は右端の最初のメモリ
    targetTick = allTicks[0];

  }else{

    // 点灯している最後のメモリ
    targetTick =
      allTicks[
        Math.min(
          level - 1,
          allTicks.length - 1
        )
      ];

  }

  if(!targetTick){
    return;
  }

  /* ---------------------------------
     表示上の座標を取得
  --------------------------------- */

  const gaugeRect =
    soloAxes.rect(gauge);

  const tickRect =
    soloAxes.rect(targetTick);

  /* ---------------------------------
     ゲージ内部のCSS座標へ変換
  --------------------------------- */

  // 表示上の座標とCSS上の座標の倍率を取得。
  // 親要素の transform: scale(...) に対応する。
  const scaleX =
    gauge.offsetWidth > 0
      ? gaugeRect.width / gauge.offsetWidth
      : 1;

  const scaleY =
    gauge.offsetHeight > 0
      ? gaugeRect.height / gauge.offsetHeight
      : 1;

  // 0除算や異常値を防止
  const safeScaleX =
    Number.isFinite(scaleX) && scaleX > 0
      ? scaleX
      : 1;

  const safeScaleY =
    Number.isFinite(scaleY) && scaleY > 0
      ? scaleY
      : 1;

  /* ---------------------------------
     メモリ中央の表示座標
  --------------------------------- */

  const tickCenterX =
    tickRect.left +
    tickRect.width / 2;

  const tickCenterY =
    tickRect.top +
    tickRect.height / 2;

  /* ---------------------------------
     ゲージ基準のCSS座標へ変換
  --------------------------------- */

  const fishLeft =
    (tickCenterX - gaugeRect.left) /
      safeScaleX -
    7;

  const fishTop =
    (tickCenterY - gaugeRect.top) /
    safeScaleY;

  /* ---------------------------------
     デバッグ
  --------------------------------- */

  if(SASOI_DEBUG_MODE) console.log(
    "魚位置補正",
    {
      level: level,
      gaugeLeft: gaugeRect.left,
      gaugeWidth: gaugeRect.width,
      gaugeCssWidth: gauge.offsetWidth,
      scaleX: safeScaleX,
      scaleY: safeScaleY,
      tickLeft: tickRect.left,
      tickWidth: tickRect.width,
      tickCenterX: tickCenterX,
      fishLeft: fishLeft,
      fishTop: fishTop
    }
  );

  /* ---------------------------------
     魚をメモリ中央へ移動
  --------------------------------- */

  fish.style.left =
    fishLeft + "px";

  fish.style.top =
    fishTop + "px";

}


// =================================
// 興味ゲージ リセット
// =================================

function resetSasoiInterestGauge(){

  sasoiInterestGauge =
    0;


  setSasoiGaugeLevel(
    0
  );


  // ---------------------------------
  // 合計値表示をリセット
  // ---------------------------------

  const totalDisplay =
    document.getElementById(
      "sasoiGaugeTotal"
    );


  if(
    totalDisplay
  ){

    totalDisplay.textContent =
      "0";

  }


  // ---------------------------------
  // 前回の加算値表示をリセット
  // ---------------------------------

  const addDisplay =
    document.getElementById(
      "sasoiGaugeAdd"
    );


  if(
    addDisplay
  ){

    // 前回のアニメーションを停止
    addDisplay.classList.remove(
      "show"
    );


    // 表示文字そのものを消す
    addDisplay.textContent =
      "";


    // 初期位置・透明状態へ戻す
    addDisplay.style.opacity =
      "0";


    addDisplay.style.transform =
      "translateX(0)";

  }


  console.log(
    "興味ゲージリセット",
    sasoiInterestGauge
  );

}



function showSasoiCombinedTitleAnimation(callback) {

// =================================
// ◎ 現在選択中の組み合わせ譜面
// =================================

const selectedScore =
getSelectedSasoiScore();

if (
!selectedScore ||
selectedScore.isCombined !== true
) {


if (
  typeof callback ===
  "function"
) {

  callback();

}

return;


}

// =================================
// ◎ 譜面タイトル表示用要素
// =================================

const scoreNumber =
document.querySelector(
".sasoi-score-number"
);

const scoreTitle =
document.querySelector(
".sasoi-score-title"
);

// =================================
// ◎ 表示要素が見つからない場合
// =================================

if (
!scoreNumber ||
!scoreTitle
) {


console.log(
  "[Sasoi] 組み合わせタイトル表示要素が見つかりません"
);

if (
  typeof callback ===
  "function"
) {

  callback();

}

return;


}

// =================================
// ◎ 組み合わせ譜面番号
// =================================

scoreNumber.textContent =
selectedScore.number || "";

// =================================
// ◎ 組み合わせ譜面名
// =================================

scoreTitle.textContent =
selectedScore.title || "";

// =================================
// ◎ 表示開始
// =================================

scoreNumber.classList.add(
"show"
);

scoreTitle.classList.add(
"show"
);

console.log(
"[Sasoi] 組み合わせ譜面タイトル表示：",
selectedScore.number,
selectedScore.title
);

// =================================
// ◎ 通常タイトル表示と同程度の間隔
// =================================

setTimeout(
function(){


  // ---------------------------------
  // 表示を消す
  // ---------------------------------

  scoreNumber.classList.remove(
    "show"
  );

  scoreTitle.classList.remove(
    "show"
  );


  // ---------------------------------
  // 次の処理
  // ---------------------------------

  if (
    typeof callback ===
    "function"
  ) {

    callback();

  }

},
1800


);

}


function resetSasoiForChartTransition() {

// =================================
// 譜面切り替え時は興味ゲージをリセット
// =================================

resetSasoiInterestGauge();

// =================================
// 組み合わせ譜面の場合
// =================================
//
// 組み合わせ譜面では
// 興味ゲージだけリセットし、
// 釣果は次の譜面へ引き継ぐ。
// =================================

if (
sasoiCombinedPlay
) {


console.log(
  "[Sasoi] 組み合わせ譜面：譜面切り替え、釣果を維持します",
  "total =",
  sasoiTotalCatchCount,
  "current =",
  sasoiCurrentCatchCount
);

return;


}

// =================================
// 通常譜面の場合
// =================================
//
// 通常譜面での譜面切り替えでは
// これまで通り釣果もリセットする。
// =================================

sasoiTotalCatchCount =
0;

sasoiCurrentCatchCount =
0;

const totalCatchCount =
document.getElementById(
"sasoiTotalCatchCount"
);

if (
totalCatchCount
) {


totalCatchCount.textContent =
  "0";


}

console.log(
"[Sasoi] 通常譜面：譜面切り替えで釣果をリセットしました"
);

}

// ==========================================
// ◎ 現在の譜面が終了したので
// ◎ 組み合わせ譜面の次へ進めるか確認
// ==========================================

function transitionToNextSasoiCombinedChart() {

// =================================
// 組み合わせ譜面ではない場合
// =================================

if (
!sasoiCombinedPlay
) {


return false;


}

// =================================
// 組み合わせ譜面データがない場合
// =================================

if (
!Array.isArray(
sasoiCombinedCharts
) ||
sasoiCombinedCharts.length === 0
) {


console.log(
  "[Sasoi] 組み合わせ譜面データがありません"
);

return false;


}

// =================================
// 次の譜面番号を計算
// =================================

const nextChartIndex =
sasoiCombinedChartIndex +
1;

// =================================
// 次の譜面が存在しない
// =================================

if (
nextChartIndex >=
sasoiCombinedCharts.length
) {


console.log(
  "[Sasoi] 組み合わせ譜面：全譜面終了"
);

return false;


}

// =================================
// 次の譜面へ移行
// =================================

sasoiCombinedChartIndex =
nextChartIndex;

console.log(
"[Sasoi] 組み合わせ譜面：次の譜面へ移行",
"index =",
sasoiCombinedChartIndex
);

// =================================
// 譜面切り替え時のリセット
// =================================
//
// 組み合わせ譜面では
// 興味ゲージだけリセットし、
// 釣果は維持する。
// =================================

resetSasoiForChartTransition();

return true;

}



function getSasoiXJudgement(note){

  if(!note){
    return null;
  }

  const tip =
    document.querySelector(
      ".sasoi-tip"
    );

  if(!tip){
    return null;
  }

  const noteRect =
    soloAxes.rect(note);

  const tipRect =
    soloAxes.rect(tip);


  // =================================
  // X軸中心
  // =================================

  const noteCenterX =
    noteRect.left +
    noteRect.width / 2;

  const tipCenterX =
    tipRect.left +
    tipRect.width / 2;


  // =================================
  // X方向の差
  // =================================

  const differenceX =
    noteCenterX -
    tipCenterX;


  const distanceX =
    Math.abs(
      differenceX
    );


  // =================================
  // 早い・遅い
  // =================================
  //
  // 音符が右側
  // → まだ穂先に到達していない
  // → EARLY
  //
  // 音符が左側
  // → 穂先を通り過ぎている
  // → LATE
  //
  // =================================

  let timing =
    "PERFECT";


  if(
    differenceX > 0
  ){

    timing =
      "EARLY";

  }else if(
    differenceX < 0
  ){

    timing =
      "LATE";

  }


  // =================================
  // 3段階判定
  // =================================

  let judgement =
    "MISS";


  if(
    distanceX <= 6
  ){

    judgement =
      "PERFECT";

  }else if(
    distanceX <= 11
  ){

    judgement =
      "GOOD";

  }else if(
    distanceX <= 13
  ){

    judgement =
      "BAD";

  }else{

    judgement =
      "MISS";

  }


  // =================================
  // PERFECTの場合
  // =================================

  if(
    judgement === "PERFECT"
  ){

    timing =
      "";

  }


  // =================================
  // 表示用文字列
  // =================================

  let display =
    judgement;


  if(
    timing
  ){

    display +=
      " " +
      timing;

  }


  // =================================
  // デバッグ
  // =================================

  console.log(
    "X軸判定",
    display,
    "X差:",
    differenceX,
    "距離:",
    distanceX
  );


  return {

    judgement:
      judgement,

    timing:
      timing,

    differenceX:
      differenceX,

    distanceX:
      distanceX,

    display:
      display

  };

}


function showSasoiXJudgement(result){

  const display =
    document.getElementById(
      "sasoiJudgementDisplay"
    );


  if(
    !display ||
    !result
  ){

    return;

  }


  // =================================
  // ●の判定結果だけ表示
  // =================================

  display.textContent =
    result.judgement;


  // =================================
  // PERFECT演出
  // =================================

  if(
    result.judgement === "PERFECT"
  ){

    showSasoiPerfectRipple();

  }


  // =================================
  // 表示クラスをリセット
  // =================================

  display.className =
    "sasoi-judgement-display";


  // =================================
  // PERFECT / GOOD / BAD / MISS
  // =================================

  display.classList.add(
    result.judgement.toLowerCase()
  );


  // =================================
  // デバッグログ
  // =================================

  console.log(
    "画面判定表示:",
    result.judgement
  );


  // =================================
  // 前回の●判定消去タイマーを解除
  // =================================

  clearTimeout(
    showSasoiXJudgement.timer
  );


  // =================================
  // ●判定は自動消去
  // =================================
  //
  // PERFECT / GOOD / BAD / MISS
  // は一定時間表示した後、
  // 自然に消す。
  //
  // HIT!! / LOST は
  // この関数では扱わない。
  //
  // =================================

  showSasoiXJudgement.timer =
    setTimeout(()=>{

      // ---------------------------------
      // 現在表示されているものが
      // ●判定だった場合だけ消す
      // ---------------------------------

      if(
        display.classList.contains("perfect") ||
        display.classList.contains("good") ||
        display.classList.contains("bad") ||
        display.classList.contains("miss")
      ){

        display.textContent =
          "";

        display.className =
          "sasoi-judgement-display";

      }

    }, 200);

}


function showSasoiActionJudgement(result){

  const display =
    document.getElementById(
      "sasoiJudgementDisplay"
    );


  if(
    !display ||
    !result
  ){

    return;

  }


  // =================================
  // ●のPERFECT表示を保護
  // =================================
  //
  // ●をPERFECTで成功した直後に、
  // 次の「―」のGOOD判定が来る場合がある。
  //
  // 「―」自体のGOOD判定は正常に成立させるが、
  // 画面上では●のPERFECTをGOODで上書きしない。
  //
  // これにより、
  //
  // ● → PERFECT
  // ― → GOOD
  //
  // のとき、
  //
  // 画面表示：
  // PERFECT
  //
  // とする。
  //
  // =================================

  if(
    result === "GOOD" &&
    display.classList.contains("perfect")
  ){

    console.log(
      "― GOOD表示をスキップ：●のPERFECT表示を保護"
    );

    return;

  }


  // =================================
  // 判定結果表示
  // =================================

  display.textContent =
    result;


  // =================================
  // 表示クラスをリセット
  // =================================

  display.className =
    "sasoi-judgement-display";


  // =================================
  // 判定結果用クラス
  // =================================
  //
  // GOOD
  // BAD
  // PERFECT
  // HIT
  // LOST
  //
  // ↓
  //
  // good
  // bad
  // perfect
  // hit
  // lost
  //
  // =================================

  display.classList.add(
    result.toLowerCase().replace(
      "!!",
      ""
    )
  );


  // =================================
  // HIT!! のときだけブルブル
  // =================================

  if(
    result === "HIT!!"
  ){

    // 前回のshakeを一度削除
    display.classList.remove(
      "shake"
    );

    // 再度アニメーションを発生させる
    void display.offsetWidth;

    display.classList.add(
      "shake"
    );

  }


  // =================================
  // デバッグログ
  // =================================

  console.log(
    "判定表示:",
    result
  );


  // =================================
  // 前回のアクション判定消去タイマーを解除
  // =================================

  clearTimeout(
    showSasoiActionJudgement.timer
  );


  // =================================
  // HIT!! / LOST は残す
  // =================================

  if(
    result === "HIT!!" ||
    result === "LOST"
  ){

    return;

  }


  // =================================
  // GOOD / BAD / PERFECT は自動消去
  // =================================

  showSasoiActionJudgement.timer =
    setTimeout(()=>{

      // ---------------------------------
      // 現在表示されているものが
      // アクション判定だった場合だけ消す
      // ---------------------------------

      if(
        display.classList.contains("perfect") ||
        display.classList.contains("good") ||
        display.classList.contains("bad")
      ){

        display.textContent =
          "";

        display.className =
          "sasoi-judgement-display";

      }

    }, 200);

}

// ―と○は等倍で穂先の前後20px（約143ms）までGOODを受け付ける。
const SASOI_ACTION_RANGE = 20;

// 音符の距離を表示倍率100％の座標に戻す。遅延補正は既に等倍の移動量。
// 境界値で画面座標の小数誤差が判定を変えないよう、0.001px単位に丸める。
function getSasoiPressX(screenX, tip, tipRect, offsetX = 0){
  const width = tip.offsetWidth;
  const scale = width > 0 && tipRect.width > 0 ? tipRect.width / width : 1;
  return Math.round((screenX / scale + offsetX) * 1000) / 1000;
}


// =================================
// ★ PRESS操作時の判定情報を保存
// =================================
//
// 実際にPRESSされた瞬間の
// 最近音符との距離を取得する。
//
// ここで保存した値を、
// 後の checkSasoiHit() で使用する。
//
// =================================

function captureSasoiPressPosition(pressedAt){

  const tip =
    document.querySelector(
      ".sasoi-tip"
    );

  const flow =
    document.getElementById(
      "sasoiFlow"
    );


  if(
    !tip ||
    !flow
  ){

    return;

  }


  const tipRect =
    soloAxes.rect(tip);


  const tipCenter =
    tipRect.left +
    tipRect.width / 2;

  // 入力イベントと同じ時刻系の再生時計を使い、描画済みの移動分だけ戻す。
  // フレーム更新前の入力、時計が使えない環境では取得した位置をそのまま使う。
  const animation = sasoiTrack?.animation;
  const frameTime = animation ? document.timeline.currentTime : sasoiTrack?.frameTime;
  let pressOffsetX = 0;
  if(Number.isFinite(pressedAt) && pressedAt > 0 && pressedAt < frameTime &&
     (!animation || (!animation.pending && animation.playState === "running"))){
    pressOffsetX = (frameTime - pressedAt) * SASOI_PX_PER_MS;
  }
  const notes =
    flow.querySelectorAll(
      "span"
    );


  let nearestNote =
    null;

  let nearestDistance =
    Infinity;

  let nearestDifferenceX =
    0;


  notes.forEach((note)=>{

    // ---------------------------------
    // 処理済み音符は無視
    // ---------------------------------

    if(
      note.dataset.done === "1" ||
      note.dataset.hit === "true"
    ){

      return;

    }


    // ---------------------------------
    // count / bite は
    // PRESS保存対象外
    // ---------------------------------

    const type =
      note.dataset.type;


    if(
      type !== "press"
    ){

      return;

    }


    // ---------------------------------
    // 音符位置
    // ---------------------------------

    const rect =
      soloAxes.rect(note);


    const noteCenter =
      rect.left +
      rect.width / 2;


    // ---------------------------------
    // X方向差
    // ---------------------------------

    const differenceX = getSasoiPressX(
      noteCenter - tipCenter, tip, tipRect, pressOffsetX
    );


    const distance =
      Math.abs(
        differenceX
      );


    // ---------------------------------
    // 一番近いPRESSを取得
    // ---------------------------------

    if(
      distance <
      nearestDistance
    ){

      nearestDistance =
        distance;

      nearestNote =
        note;

      nearestDifferenceX =
        differenceX;

    }

  });


  // =================================
  // PRESS音符が存在しない
  // =================================

  if(
    !nearestNote
  ){

    sasoiPressPendingDistance =
      null;

    sasoiPressPendingDifferenceX =
      null;

    sasoiPressPendingNoteId =
      null;

    return;

  }


  // =================================
  // ★ 実際に押した瞬間の値を保存
  // =================================

  sasoiPressPendingDistance =
    nearestDistance;

  sasoiPressPendingDifferenceX =
    nearestDifferenceX;

  sasoiPressPendingNoteId =
    nearestNote.dataset.id;


  console.log(
    "★ PRESS瞬間位置保存",
    "ID:",
    sasoiPressPendingNoteId,
    "距離:",
    sasoiPressPendingDistance.toFixed(2),
    "px",
    "X差:",
    sasoiPressPendingDifferenceX.toFixed(2),
    "px"
  );

  return {nearestNote, nearestDistance, nearestDifferenceX};
}

// =================================
// Hit判定
// =================================

function checkSasoiHit(){

  const tip =
    document.querySelector(".sasoi-tip");

  const flow =
    document.getElementById("sasoiFlow");

  if(!tip || !flow) return;

  const tipRect =
    soloAxes.rect(tip);

  // =================================
  // 流れている音符を取得
  // =================================

  const notes =
    flow.querySelectorAll("span");

  let nearestNote = null;
  let nearestDistance = Infinity;
  let nearestDifferenceX = 0;

  // 通過MISSの確認でも同じフレームの中心座標を使う。
  const noteCenters = [];
  notes.forEach((note, index)=>{

    // 成功済みは無視
    if(note.dataset.done === "1"){
      return;
    }

    const rect =
      soloAxes.rect(note);

    // =================================
    // X軸中心だけで判定
    // =================================

    const noteCenter =
      rect.left +
      rect.width / 2;
    noteCenters[index] = noteCenter;
    const tipCenter =
      tipRect.left +
      tipRect.width / 2;

    // =================================
    // X方向の差
    // =================================
    //
    // プラス
    // → 音符が右側
    // → EARLY
    //
    // マイナス
    // → 音符が左側
    // → LATE
    //
    // =================================

    const differenceX =
      noteCenter -
      tipCenter;

    const distance =
      Math.abs(
        differenceX
      );

    if(
      distance <
      nearestDistance
    ){

      nearestDistance =
        distance;

      nearestNote =
        note;

      nearestDifferenceX =
        differenceX;

    }

  });

  // =================================
  // 音符が無い場合
  // =================================

  if(!nearestNote){
    return;
  }

  // =================================
  // count は判定対象外
  // =================================

  if(
    nearestNote.dataset.type === "count"
  ){
    return;
  }

// =================================
// ★ 通過済み音符のMISS処理
// =================================
//
// 一番近い音符だけを見ていると、
// 音符が速く流れた場合に
// 「判定範囲を通過した音符」が
// MISSにならないことがある。
//
// そのため、現在画面上にある
// 未処理音符を確認し、
// 穂先中心を十分左へ通過した
// 音符をMISSとして処理する。
//
// ※ count / bite はここでは対象外
// ※ 成功判定そのものは変更しない
// =================================

const tipCenterForMiss =
  tipRect.left +
  tipRect.width / 2;

const missLimit =
  tipRect.width * 0;


notes.forEach((note, index)=>{

  // ---------------------------------
  // すでに処理済みなら無視
  // ---------------------------------

  if(
    note.dataset.done === "1" ||
    note.dataset.hit === "true"
  ){

    return;

  }

  // ---------------------------------
  // 対象となる音符種類
  // ---------------------------------

  const type =
    note.dataset.type;

  if(
    type !== "press" &&
    type !== "hold" &&
    type !== "release"
  ){

    return;

  }

  // ---------------------------------
  // 音符位置
  // ---------------------------------

  const noteCenter = noteCenters[index];

  // ---------------------------------
  // 穂先中心より十分左へ
  // 通過したか確認
  // ---------------------------------

  // ―と○は別の音符が最寄りになっても、受付範囲を過ぎたら一度だけMISS。
  const passed = type === "press"
    ? noteCenter < missLimit
    : noteCenter < tipCenterForMiss &&
      getSasoiPressX(noteCenter - tipCenterForMiss, tip, tipRect) < -SASOI_ACTION_RANGE;
  if(passed){

    console.log(
      "★ 通過MISS",
      "ID:",
      note.dataset.id,
      "type:",
      type,
      "noteCenter:",
      noteCenter.toFixed(1)
    );

    // ---------------------------------
    // MISS表示
    // ---------------------------------

    if(
      typeof showSasoiXJudgement ===
      "function"
    ){

      showSasoiXJudgement({

        judgement:
          "MISS",

        timing:
          "",

        differenceX:
          noteCenter -
          tipCenterForMiss,

        distanceX:
          Math.abs(
            noteCenter -
            tipCenterForMiss
          ),

        display:
          "MISS"

      });

    }

    // ---------------------------------
    // 音符を処理済みにする
    // ---------------------------------

    note.dataset.done =
      "1";

    note.dataset.hit =
      "true";

  }

});


// ---------------------------------
// ログ出力if (false) を if (true) に変更で復活
// ---------------------------------

if (false) {
    console.log(
        "最近音符",
        nearestNote.dataset.id,
        nearestNote.dataset.type,
        "距離",
        nearestDistance,
        "visibility:",
        getComputedStyle(nearestNote).visibility
    );
}



  // =================================
  // 音符種類
  // =================================

  const noteType =
    nearestNote.dataset.type;

  // ―と○は範囲内に来てから従来の押下・解放状態を確認する。
  if(noteType === "hold" || noteType === "release"){
    if(Math.abs(getSasoiPressX(nearestDifferenceX, tip, tipRect)) > SASOI_ACTION_RANGE){
      return;
    }
  }

  // ●の受付・通過MISSは従来の等倍判定を維持。
  if(noteType === "press"){
    nearestDifferenceX = getSasoiPressX(nearestDifferenceX, tip, tipRect);
    nearestDistance = Math.abs(nearestDifferenceX);
  }

  // =================================
  // PRESS音符の通過MISS判定
  // =================================
  //
  // PRESSが成功しないまま
  // 穂先中心を通過した場合、
  // そのPRESSをMISSとして処理する。
  //
  // 重要：
  //
  // 13px以内
  // → PRESS受付範囲
  //
  // 13pxを超えて右側
  // → まだMISSにしない
  //
  // 穂先中心を通過して
  // さらに左側へ13px以上進んだ
  // → MISS
  //
  // この処理はPRESSだけ。
  //
  // HOLD / RELEASE / BITEには
  // 影響させない。
  // =================================

  if(
    noteType === "press"
  ){

    // ---------------------------------
    // まだ処理されていないPRESSだけ対象
    // ---------------------------------

    if(
      nearestNote.dataset.hit !== "true"
    ){

      // ---------------------------------
      // 音符が穂先中心より左側へ
      // 13px以上通過したか確認
      // ---------------------------------

      if(
        nearestDifferenceX <
        -13
      ){

        console.log(
          "PRESS MISS",
          "譜面ID:",
          nearestNote.dataset.id,
          "X差:",
          nearestDifferenceX.toFixed(1),
          "px"
        );


        // ---------------------------------
        // MISS表示
        // ---------------------------------

        if(
          typeof showSasoiXJudgement ===
          "function"
        ){

          showSasoiXJudgement({

            judgement:
              "MISS",

            timing:
              "LATE",

            differenceX:
              nearestDifferenceX,

            distanceX:
              nearestDistance,

            display:
              "MISS LATE"

          });

        }


        // ---------------------------------
        // 音符を処理済みにする
        // ---------------------------------

        nearestNote.dataset.done =
          "1";

        nearestNote.dataset.hit =
          "true";


        // ---------------------------------
        // MISS処理終了
        // ---------------------------------

        return;

      }

    }

  }

  // =================================
  // ● press / ◎ bite
  // のみ距離判定を使用
  // =================================

  const useDistanceJudgement =
    noteType === "press";

  // =================================
  // X軸判定
  // =================================
  //
  // 重要：
  //
  // ここでは「まだ判定範囲に
  // 入っていない音符」をMISS表示しない。
  //
  // PRESS
  // → 13px以内から判定表示
  //
  // BITE
  // → 10px以内から判定表示
  //
  // つまり、
  //
  // まだ遠い
  // → 何も表示しない
  //
  // 判定範囲に入った
  // → PERFECT / GOOD / BAD
  //
  // =================================

  let xJudgement =
    "MISS";

  let xTiming =
    "";

  let xJudgementText =
    "";

  // =================================
  // 距離判定対象の場合
  // =================================

  if(
    useDistanceJudgement
  ){

    // =================================
    // 音符種類ごとの
    // X軸判定開始距離
    // =================================
    //
    // PRESS
    // → 13px以内
    //
    // BITE
    // → 10px以内
    //
    // =================================

    const judgementStartDistance =
      noteType === "press"
        ? 13
        : 10;

    // =================================
    // まだ判定範囲外
    // =================================
    //
    // ここではMISSを表示しない。
    //
    // 実際のPRESS/BITE判定も
    // まだ行われない。
    //
    // =================================

    if(
      nearestDistance >
      judgementStartDistance
    ){

      return;

    }

    // =================================
    // X軸4段階判定
    // =================================
    //
    // 0～6px
    // PERFECT
    //
    // 6～11px
    // GOOD
    //
    // 11～13px
    // BAD
    //
    // =================================

    if(
      nearestDistance <= 6
    ){

      xJudgement =
        "PERFECT";

    }else if(
      nearestDistance <= 11
    ){

      xJudgement =
        "GOOD";

    }else{

      xJudgement =
        "BAD";

    }

    // =================================
    // EARLY / LATE
    // =================================
    //
    // 中心より右側
    // → EARLY
    //
    // 中心より左側
    // → LATE
    //
    // PERFECTでも表示する。
    //
    // =================================

    if(
      nearestDifferenceX > 0
    ){

      xTiming =
        "EARLY";

    }else if(
      nearestDifferenceX < 0
    ){

      xTiming =
        "LATE";

    }

    // =================================
    // 表示文字
    // =================================

    xJudgementText =
      xJudgement;

    if(
      xTiming
    ){

      xJudgementText +=
        " " +
        xTiming;

    }

    // =================================
    // X軸判定ログ
    // =================================

    if(SASOI_DEBUG_MODE) console.log(
      "X軸判定:",
      xJudgementText,
      "差:",
      nearestDifferenceX.toFixed(1),
      "px",
      "距離:",
      nearestDistance.toFixed(1),
      "px"
    );

  }

  // =================================
  // 現在の実際の判定
  // =================================
  //
  // ● press
  // ◎ bite
  //
  // のみ距離を使う。
  //
  // ー hold
  // ○ release
  //
  // は距離による成功判定をしない。
  //
  // =================================


// =================================
// PRESS
// =================================

if(
  noteType === "press"
){

  // ---------------------------------
  // すでに処理済みなら終了
  // ---------------------------------

  if(
    nearestNote.dataset.hit === "true"
  ){

    return;

  }


  // =================================
  // ★ 新しいPRESS操作があるか確認
  // =================================

  if(
    !sasoiPressPending
  ){

    if(SASOI_DEBUG_MODE) console.log(
      "PRESS待機（新しいPRESS操作なし）",
      "現在距離:",
      nearestDistance.toFixed(1),
      "px"
    );

    return;

  }


  // =================================
  // ★ 実際にPRESSした瞬間の距離を使用
  // =================================

  let pressDistance =
    sasoiPressPendingDistance;

  let pressDifferenceX =
    sasoiPressPendingDifferenceX;


  // =================================
  // 保存値がない場合
  // =================================
  //
  // 念のため現在位置を使用する。
  // 通常はこちらには入らない。
  //
  // =================================

  if(
    pressDistance === null ||
    pressDifferenceX === null
  ){

    pressDistance =
      nearestDistance;

    pressDifferenceX =
      nearestDifferenceX;


    console.log(
      "PRESS保存値なし → 現在位置を使用"
    );

  }


  // =================================
  // ★ 保存した音符IDと
  // 現在の音符IDが違う場合
  // =================================
  //
  // PRESSした後に別の音符が
  // 一番近い音符になった場合、
  // 別の音符を誤判定しない。
  //
  // =================================

  if(
    sasoiPressPendingNoteId !== null &&
    nearestNote.dataset.id !==
      String(
        sasoiPressPendingNoteId
      )
  ){

    if(SASOI_DEBUG_MODE) console.log(
      "PRESS対象音符が変更されたため待機",
      "保存ID:",
      sasoiPressPendingNoteId,
      "現在ID:",
      nearestNote.dataset.id
    );

    return;

  }


  // =================================
  // ★ PRESS瞬間の判定ログ
  // =================================

  console.log(
    "★ PRESS瞬間判定",
    "ID:",
    nearestNote.dataset.id,
    "距離:",
    pressDistance.toFixed(2),
    "px",
    "X差:",
    pressDifferenceX.toFixed(2),
    "px"
  );


  // =================================
  // X軸判定
  // =================================
  //
  // 0～9px
  // → PERFECT
  //
  // 9～11px
  // → GOOD
  //
  // 11～13px
  // → BAD
  //
  // 13px超
  // → 判定範囲外
  //
  // =================================

  let pressJudgement =
    "MISS";

  let pressTiming =
    "";

  let pressJudgementText =
    "";


  // =================================
  // 判定範囲外
  // =================================

  if(
    pressDistance >
    13
  ){

    // ---------------------------------
    // 早すぎ / 遅すぎ
    // ---------------------------------

    if(
      pressDifferenceX > 0
    ){

      pressTiming =
        "EARLY";

    }else if(
      pressDifferenceX < 0
    ){

      pressTiming =
        "LATE";

    }


    console.log(
      "PRESS判定範囲外",
      pressTiming,
      "距離:",
      pressDistance.toFixed(1),
      "px"
    );


    // ---------------------------------
    // ★ PRESS操作は消費する
    // ---------------------------------
    //
    // 13pxより外で押した場合、
    // そのPRESSを後から成功扱いにはしない。
    //
    // これが今回の重要な変更。
    //
    // ---------------------------------

    sasoiPressPending =
      false;

    sasoiPressPendingDistance =
      null;

    sasoiPressPendingDifferenceX =
      null;

    sasoiPressPendingNoteId =
      null;


    return;

  }


  // =================================
  // PERFECT
  // =================================

  if(
    pressDistance <= 6
  ){

    pressJudgement =
      "PERFECT";

  }


  // =================================
  // GOOD
  // =================================

  else if(
    pressDistance <= 11
  ){

    pressJudgement =
      "GOOD";

  }


  // =================================
  // BAD
  // =================================

  else{

    pressJudgement =
      "BAD";

  }


  // =================================
  // EARLY / LATE
  // =================================

  if(
    pressDifferenceX > 0
  ){

    pressTiming =
      "EARLY";

  }

  else if(
    pressDifferenceX < 0
  ){

    pressTiming =
      "LATE";

  }


  // =================================
  // 表示文字
  // =================================

  pressJudgementText =
    pressJudgement;


  if(
    pressTiming
  ){

    pressJudgementText +=
      " " +
      pressTiming;

  }


  // =================================
  // 判定ログ
  // =================================

  console.log(
    "X軸判定:",
    pressJudgementText,
    "差:",
    pressDifferenceX.toFixed(1),
    "px",
    "距離:",
    pressDistance.toFixed(1),
    "px"
  );


  // =================================
  // ★ 3回目PRESS詳細デバッグ
  // =================================

  if(
    nearestNote.dataset.id === "21" ||
    nearestNote.dataset.id === "23" ||
    nearestNote.dataset.id === "25"
  ){

    const now =
      Date.now();


    console.log(
      "================================="
    );


    console.log(
      "★ PRESS瞬間判定詳細"
    );


    console.log(
      "譜面ID:",
      nearestNote.dataset.id
    );


    console.log(
      "譜面予定時刻:",
      nearestNote.dataset.time ||
      "time情報なし"
    );


    console.log(
      "現在時刻:",
      now
    );


    console.log(
      "PRESS瞬間距離:",
      pressDistance.toFixed(2),
      "px"
    );


    console.log(
      "PRESS瞬間X差:",
      pressDifferenceX.toFixed(2),
      "px"
    );


    console.log(
      "判定:",
      pressJudgement
    );


    console.log(
      "タイミング:",
      pressTiming
    );


    console.log(
      "判定表示:",
      pressJudgementText
    );


    console.log(
      "sasoiAction:",
      sasoiAction
    );


    console.log(
      "sasoiPressPending:",
      sasoiPressPending
    );


    console.log(
      "================================="
    );

  }


  // =================================
  // 実際の判定表示
  // =================================

  if(
    typeof showSasoiXJudgement ===
    "function"
  ){

    showSasoiXJudgement({

      judgement:
        pressJudgement,

      timing:
        pressTiming,

      differenceX:
        pressDifferenceX,

      distanceX:
        pressDistance,

      display:
        pressJudgementText

    });

  }


  // =================================
  // PRESS操作を消費
  // =================================

  sasoiPressPending =
    false;


  sasoiPressPendingDistance =
    null;


  sasoiPressPendingDifferenceX =
    null;


  sasoiPressPendingNoteId =
    null;


  // =================================
  // 成功済みにする
  // =================================

  nearestNote.dataset.done =
    "1";


  nearestNote.dataset.hit =
    "true";


  // =================================
  // 興味ゲージ加算
  // =================================

  addSasoiInterest(
    pressJudgement
  );


  // =================================
  // 押し開始時間記録
  // =================================

  sasoiPressStartTime =
    Date.now();


  sasoiStopReady =
    false;


  console.log(
    "押し開始時間記録"
  );


  return;

}

  // =================================
  // HOLD
  // =================================
  //
  // ー hold は
  // 「中心から何px離れているか」
  // では判定しない。
  //
  // 押している状態だけを確認する。
  //
  // =================================

  if(
    noteType === "hold"
  ){

    // ---------------------------------
    // すでに処理済みなら終了
    // ---------------------------------

    if(
      nearestNote.dataset.hit === "true"
    ){

      return;

    }

    // ---------------------------------
    // 押しっぱなし中だけ成功
    // ---------------------------------

    if(
      sasoiAction !== "press"
    ){

      if(SASOI_DEBUG_MODE) console.log(
        "hold待機中（まだ押していない）"
      );

      return;

    }

    // ---------------------------------
    // HOLD成功
    // ---------------------------------

    console.log(
      "成功 hold"
    );

    showSasoiActionJudgement(
      "GOOD"
    );

    // ---------------------------------
    // 成功済みにする
    // ---------------------------------

    nearestNote.dataset.done =
      "1";

    nearestNote.dataset.hit =
      "true";

    // ---------------------------------
    // 興味ゲージ加算
    // ---------------------------------

    addSasoiInterest(
      "GOOD"
    );

    // ---------------------------------
    // 止め成立
    // ---------------------------------

    sasoiStopReady =
      true;

    console.log(
      "止め成立フラグON"
    );

    sasoiDebugText.stop =
      "READY";

    updateSasoiDebug();

    return;

  }

// =================================
// RELEASE
// =================================
//
// ○ release
//
// 「sasoiAction === "release"」だけでは
// 成功にしない。
//
// ゲーム開始直後も
//
// sasoiAction === "release"
//
// になっているため、
// 何も操作していないのにrelease成功してしまう。
//
// そこで、実際にPRESS成功後に
// 押し開始時間が記録されているかを確認する。
//
// 実際の流れ:
//
// PRESS成功
// ↓
// sasoiPressStartTime が記録される
// ↓
// 指を離す
// ↓
// sasoiAction === "release"
// ↓
// RELEASE成功
//
// =================================

if(
  noteType === "release"
){

  // ---------------------------------
  // すでに処理済みなら終了
  // ---------------------------------

  if(
    nearestNote.dataset.hit === "true"
  ){

    return;

  }


  // ---------------------------------
  // 魚が掛かった後のrelease失敗
  // ---------------------------------

  if(
    sasoiFishOn &&
    sasoiAction !== "release"
  ){

    console.log(
      "魚が掛かった状態で離せませんでした"
    );


    sasoiFishOn =
      false;


    sasoiFishTime =
      null;


    sasoiStopReady =
      false;


    if(
      typeof showSasoiMessage ===
      "function"
    ){

      showSasoiMessage(
        "あっ…魚が逃げてしまいました"
      );

    }


    return;

  }


  // ---------------------------------
  // 実際に押していたか確認
  // ---------------------------------
  //
  // 何も操作していない場合:
  //
  // sasoiPressStartTime === null
  //
  // なので成功させない。
  //
  // PRESS成功後なら:
  //
  // sasoiPressStartTime !== null
  //
  // なのでrelease成功候補になる。
  //
  // ---------------------------------

  if(
    sasoiPressStartTime === null ||
    sasoiAction !== "release"
  ){

    if(SASOI_DEBUG_MODE) console.log(
      "release待機中（実際のrelease操作なし）"
    );

    return;

  }


  // ---------------------------------
  // RELEASE成功
  // ---------------------------------

  console.log(
    "成功 release"
  );


  showSasoiActionJudgement(
    "GOOD"
  );


  // ---------------------------------
  // 成功済みにする
  // ---------------------------------

  nearestNote.dataset.done =
    "1";


  nearestNote.dataset.hit =
    "true";


  // ---------------------------------
  // 興味ゲージ加算
  // ---------------------------------

  addSasoiInterest(
    "GOOD"
  );


  // ---------------------------------
  // 押していた時間を計測
  // ---------------------------------

  sasoiHoldTime =
    Date.now()
    -
    sasoiPressStartTime;


  console.log(
    "止め時間:",
    sasoiHoldTime,
    "ms"
  );


  // ---------------------------------
  // 押し開始時間をリセット
  // ---------------------------------

  sasoiPressStartTime =
    null;


  return;

}

  // =================================
  // BITE
  // =================================
  //
  // ◎ bite は今回変更しない。
  //
  // 距離判定は現在どおり使用する。
  // 興味ゲージ → ◎発生 → アワセ待機
  // の流れも維持する。
  //
  // =================================

  if(
    noteType === "bite"
  ){

    // ---------------------------------
    // ◎の判定範囲
    // ---------------------------------

    if(
      nearestDistance >= 13 ||
      nearestNote.dataset.hit === "true"
    ){

      return;

    }

    console.log(
      "BITE判定"
    );

    // ---------------------------------
    // 興味ゲージ不足
    // ---------------------------------

    if(
      sasoiInterestGauge <
      SASOI_INTEREST_REQUIRED
    ){

      console.log(
        "BITE：興味ゲージ不足",
        sasoiInterestGauge,
        "/",
        SASOI_INTEREST_REQUIRED
      );

      nearestNote.dataset.done =
        "1";

      nearestNote.dataset.hit =
        "true";

      sasoiBiteWaiting =
        false;

      sasoiBiteStartTime =
        null;

      sasoiBiteActionAtStart =
        null;

      sasoiBiteReleasePending =
        false;

      return;

    }

    // ---------------------------------
    // 興味ゲージ十分
    // ---------------------------------

    console.log(
      "BITE：興味ゲージ十分"
    );

    // =================================
    // ◎ つんつん発生
    // =================================

    console.log(
      "◎ つんつん発生"
    );

    // ---------------------------------
    // 魚はまだ掛かっていない
    // ---------------------------------

    sasoiFishOn =
      false;

    sasoiFishTime =
      null;

    // =================================
    // ◎発生直前の指の状態を記録
    // =================================

    sasoiBiteActionAtStart =
      sasoiAction;

    console.log(
      "◎発生時の操作状態:",
      sasoiBiteActionAtStart
    );

    // ---------------------------------
    // ◎アワセ受付開始
    // ---------------------------------

    sasoiBiteWaiting =
      true;

    sasoiBiteStartTime =
      Date.now();

    // ---------------------------------
    // 新しいrelease待ち
    // ---------------------------------

    sasoiBiteReleasePending =
      false;

    console.log(
      "◎アワセ待機開始"
    );

    // ---------------------------------
    // デバッグ表示
    // ---------------------------------

    sasoiDebugText.fish =
      "BITE";

    updateSasoiDebug();

    console.log(
      "魚がつんつんしている状態になりました"
    );

    // =================================
    // 穂先ブルブル
    // =================================

    if(
      !sasoiHitAnimating
    ){

      console.log(
        "◎ブルブル開始処理",
        "ゲージ:",
        sasoiInterestGauge,
        "hitAnimating:",
        sasoiHitAnimating
      );

      sasoiHitAnimating =
        true;

      console.log(
        "◎hitクラス追加前",
        "tip:",
        tip,
        "class:",
        tip.className
      );

      tip.classList.add(
        "hit"
      );

      console.log(
        "◎hitクラス追加後",
        "class:",
        tip.className,
        "hasHit:",
        tip.classList.contains("hit")
      );

      setTimeout(()=>{

        console.log(
          "◎ブルブル終了",
          "class削除前:",
          tip.className
        );

        tip.classList.remove(
          "hit"
        );

        sasoiHitAnimating =
          false;

        console.log(
          "◎ブルブル終了後",
          "class:",
          tip.className,
          "hitAnimating:",
          sasoiHitAnimating
        );

      },250);

    }else{

      console.log(
        "◎ブルブル処理スキップ",
        "理由: sasoiHitAnimating が true",
        "ゲージ:",
        sasoiInterestGauge
      );

    }

    // ---------------------------------
    // bite音符を消費
    // ---------------------------------

    nearestNote.dataset.done =
      "1";

    nearestNote.dataset.hit =
      "true";

    // ---------------------------------
    // 興味ゲージリセット
    // ---------------------------------

    sasoiInterestGauge =
      0;

    console.log(
      "興味ゲージリセット"
    );

    // ---------------------------------
    // ★ここで終了
    // ---------------------------------

    return;

  }

}


// =================================
// ◎ 魚が掛かった瞬間の大ブルブル演出
// =================================

function playSasoiFishOnShake(){

  const tip =
    document.querySelector(
      ".sasoi-tip"
    );


  if(
    !tip
  ){

    return;

  }


  console.log(
    "🎣 魚が掛かった！大ブルブル演出開始"
  );


  // =================================
  // 既存の魚掛かり演出をリセット
  // =================================

  tip.classList.remove(
    "fish-on"
  );


  // 再トリガー用
  void tip.offsetWidth;


  // =================================
  // 魚掛かり大ブルブル開始
  // =================================

  tip.classList.add(
    "fish-on"
  );


  // =================================
  // 約5秒後に演出終了
  // =================================

  setTimeout(
    () => {

      tip.classList.remove(
        "fish-on"
      );


      console.log(
        "🎣 魚掛かり大ブルブル演出終了"
      );

    },
    5000
  );

}


// =================================
// ◎ アワセ判定
// =================================

function checkSasoiBiteAction(){

if(!sasoiBiteWaiting){
return;
}

const elapsed =
Date.now() -
sasoiBiteStartTime;

// =================================
// ◎ RELEASEされていない
// =================================
//
// RELEASE前は時間判定をしない。
//
// 300ms経過によるLOSTは、
// 別のsasoiBiteTimeoutTimerが担当する。
//
// =================================

if(!sasoiBiteReleasePending){

return;

}

// =================================
// ◎発生時にPRESS状態だったか確認
// =================================

if(
sasoiBiteActionAtStart !==
"press"
){

console.log(
  "◎アワセ失敗：◎発生時に指が置かれていませんでした",
  elapsed,
  "ms"
);

console.log(
  "LOST"
);

showSasoiActionJudgement(
  "LOST"
);

console.log(
  "アワセ準備ができていなかったため魚を掛けられませんでした"
);


sasoiFishOn =
  false;

sasoiFishTime =
  null;


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "LOST";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "アワセの準備ができていませんでした"
  );

}


return;

}

// =================================
// ◎ 早すぎ判定
// =================================

if(
elapsed <
SASOI_BITE_TOO_EARLY
){

console.log(
  "◎アワセ失敗：早すぎ",
  elapsed,
  "ms"
);

console.log(
  "LOST"
);

showSasoiActionJudgement(
  "LOST"
);

console.log(
  "魚がまだ仕掛けを食い込んでいません"
);


sasoiFishOn =
  false;

sasoiFishTime =
  null;


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "LOST";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "早すぎました"
  );

}


return;

}

// =================================
// ◎ SUPER EARLY
// =================================

if(
elapsed >=
SASOI_BITE_EARLY_START &&
elapsed <
SASOI_BITE_EARLY_END
){

console.log(
  "◎アワセ成功：SUPER EARLY",
  elapsed,
  "ms"
);

console.log(
  "HIT"
);

showSasoiActionJudgement(
  "HIT!!"
);

showSasoiCatchResult();

playSasoiFishOnShake();

console.log(
  "超早合わせで魚が掛かった！"
);


sasoiFishOn =
  true;

sasoiFishTime =
  Date.now();


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "HIT";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "早合わせで魚が掛かりました！"
  );

}


return;

}

// =================================
// ◎ BEST
// =================================

if(
elapsed >=
SASOI_BITE_BEST_START &&
elapsed <
SASOI_BITE_BEST_END
){

console.log(
  "◎アワセ成功：BEST",
  elapsed,
  "ms"
);

console.log(
  "HIT"
);

showSasoiActionJudgement(
  "HIT!!"
);

showSasoiCatchResult();

playSasoiFishOnShake();

console.log(
  "魚がしっかり掛かった！"
);


sasoiFishOn =
  true;

sasoiFishTime =
  Date.now();


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "HIT";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "魚がしっかり掛かりました！"
  );

}


return;

}

// =================================
// ◎ LATE
// =================================

if(
elapsed >=
SASOI_BITE_LATE_START &&
elapsed <
SASOI_BITE_LATE_END
){

console.log(
  "◎アワセ成功：LATE",
  elapsed,
  "ms"
);

console.log(
  "HIT"
);

showSasoiActionJudgement(
  "HIT!!"
);

showSasoiCatchResult();

playSasoiFishOnShake();

console.log(
  "遅めのアワセでも魚が掛かりました！"
);


sasoiFishOn =
  true;

sasoiFishTime =
  Date.now();


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "HIT";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "遅めのアワセでも掛かりました！"
  );

}


return;

}

// =================================
// ◎ TOO LATE
// =================================
//
// RELEASE操作そのものが300ms以降だった場合。
//
// =================================

if(
elapsed >=
SASOI_BITE_TOO_LATE
){

console.log(
  "◎アワセ失敗：遅すぎ",
  elapsed,
  "ms"
);

console.log(
  "LOST"
);

showSasoiActionJudgement(
  "LOST"
);

console.log(
  "魚が逃げた..."
);


sasoiFishOn =
  false;

sasoiFishTime =
  null;


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


// =================================
// ◎ BITE時間切れタイマー停止
// =================================

if(
  sasoiBiteTimeoutTimer
){

  clearTimeout(
    sasoiBiteTimeoutTimer
  );

  sasoiBiteTimeoutTimer =
    null;

}


sasoiDebugText.fish =
  "LOST";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "あっ…魚が逃げてしまいました"
  );

}


return;

}

}


// =================================
// PRESS判定用
// =================================
//
// pointerdownした瞬間のPRESSを
// 判定するための関数。
// =================================

function checkSasoiPress(position){
  if(!position){
    sasoiPressPending = false;
    return;
  }

  // 押下時に確定した音符と位置を共有する。ここでは再検索しない。
  const {nearestNote, nearestDistance, nearestDifferenceX} = position;


  // =================================
  // 13pxより外なら判定しない
  // =================================

  if(
    nearestDistance >
    13
  ){

    console.log(
      "PRESS判定範囲外",
      "ID:",
      nearestNote.dataset.id,
      "距離:",
      nearestDistance.toFixed(2),
      "px"
    );

    return;

  }


  // =================================
  // X軸判定
  // =================================

  let xJudgement =
    "MISS";

  let xTiming =
    "";


  // ---------------------------------
  // PERFECT
  // 0～6px
  // ---------------------------------

  if(
    nearestDistance <=
    6
  ){

    xJudgement =
      "PERFECT";

  }

  // ---------------------------------
  // GOOD
  // 6～11px
  // ---------------------------------

  else if(
    nearestDistance <=
    11
  ){

    xJudgement =
      "GOOD";

  }

  // ---------------------------------
  // BAD
  // 11～13px
  // ---------------------------------

  else{

    xJudgement =
      "BAD";

  }


  // =================================
  // EARLY / LATE
  // =================================

  if(
    nearestDifferenceX >
    0
  ){

    xTiming =
      "EARLY";

  }

  else if(
    nearestDifferenceX <
    0
  ){

    xTiming =
      "LATE";

  }


  // =================================
  // 表示文字
  // =================================

  let xJudgementText =
    xJudgement;


  if(
    xTiming
  ){

    xJudgementText +=
      " " +
      xTiming;

  }


  // =================================
  // ログ
  // =================================

  console.log(
    "================================="
  );

  console.log(
    "PRESS実操作判定"
  );

  console.log(
    "譜面ID:",
    nearestNote.dataset.id
  );

  console.log(
    "距離:",
    nearestDistance.toFixed(2),
    "px"
  );

  console.log(
    "X差:",
    nearestDifferenceX.toFixed(2),
    "px"
  );

  console.log(
    "判定:",
    xJudgement
  );

  console.log(
    "タイミング:",
    xTiming
  );

  console.log(
    "表示:",
    xJudgementText
  );

  console.log(
    "================================="
  );


  // =================================
  // 判定表示
  // =================================

  if(
    typeof showSasoiXJudgement ===
    "function"
  ){

    showSasoiXJudgement({

      judgement:
        xJudgement,

      timing:
        xTiming,

      differenceX:
        nearestDifferenceX,

      distanceX:
        nearestDistance,

      display:
        xJudgementText

    });

  }


  // =================================
  // 興味ゲージ
  // =================================

  addSasoiInterest(
    xJudgement
  );


  // =================================
  // PRESS成功
  // =================================

  nearestNote.dataset.done =
    "1";

  nearestNote.dataset.hit =
    "true";


  // =================================
  // 押し開始時間
  // =================================

  sasoiPressStartTime =
    Date.now();


  sasoiStopReady =
    false;


  // =================================
  // PRESS操作を消費
  // =================================

  sasoiPressPending =
    false;


  console.log(
    "押し開始時間記録"
  );

}



function stopSasoiCheck(){


  // =================================
  // プレイ状態終了
  // =================================

  sasoiPlaying =
    false;


  // =================================
  // 旧 setInterval 停止
  // =================================
  //
  // 念のため残しておく。
  // 現在はrequestAnimationFrame()が
  // メイン判定ループ。
  //
  // =================================

  if(
    sasoiTimer
  ){

    clearInterval(
      sasoiTimer
    );


    sasoiTimer =
      null;

  }


  // =================================
  // requestAnimationFrame 停止
  // =================================
  //
  // ③で判定ループを
  // requestAnimationFrame()に変更したため、
  // stop時はこちらも必ず停止する。
  //
  // =================================

  if(
    sasoiAnimationFrame !== null
  ){

    cancelAnimationFrame(
      sasoiAnimationFrame
    );


    sasoiAnimationFrame =
      null;

  }


  // =================================
  // デバッグ
  // =================================

  console.log(
    "誘い判定終了"
  );

}


function resetSasoiToMenu(){

// =================================
// 一時停止状態を完全解除
// =================================

sasoiPaused = false;

// =================================
// 一時停止表示を完全解除
// =================================

const pauseDisplay = document.getElementById("sasoiPauseDisplay");

if(pauseDisplay){

pauseDisplay.style.display = "none";

console.log("🔴 resetSasoiToMenu：一時停止表示を解除", pauseDisplay.style.display);

}

// =================================
// 一時停止ボタンを完全リセット
// =================================

// ---------------------------------
// 自動消去タイマーを停止
// ---------------------------------

if(
sasoiPauseButtonHideTimer
){

clearTimeout(
sasoiPauseButtonHideTimer
);

sasoiPauseButtonHideTimer =
null;

}

// ---------------------------------
// ボタンを取得
// ---------------------------------

const pauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
pauseButton
){

// 通常状態
pauseButton.textContent =
"Ⅱ";

// ★ リトライ時は必ず非表示
pauseButton.style.display =
"none";

}

// =================================
// 現在のプレイを停止
// =================================

stopSasoiCheck();

// =================================
// 旧プレイセッションを無効化
// =================================

sasoiPlaySessionId++;

console.log(
"🎵 誘いの名人：旧プレイセッションを無効化",
sasoiPlaySessionId
);

// =================================
// 流れている音符を完全削除
// =================================

const sasoiFlow =
document.getElementById(
"sasoiFlow"
);

if(
sasoiFlow
){

sasoiFlow.innerHTML = "";
sasoiTrack?.animation?.cancel();
sasoiTrack = null;

sasoiFlow.classList.remove(
"show"
);

console.log(
"🎵 誘いの名人：流れている音符を完全削除"
);

}

// =================================
// 現在のプレイタイマーを停止
// =================================

if(
sasoiPlayTimer
){

clearTimeout(
sasoiPlayTimer
);

sasoiPlayTimer =
null;

}

// =================================
// 組み合わせ譜面の判定表示タイマー停止
// =================================

if(
sasoiCombinedJudgementHideTimer
){

clearTimeout(
sasoiCombinedJudgementHideTimer
);

sasoiCombinedJudgementHideTimer =
null;

}

// =================================
// 譜面選択アニメーションを完全リセット
// =================================

const selectText =
document.querySelector(
".sasoi-score-select-text"
);

if(
selectText
){

selectText.classList.remove(
"is-sliding",
"slide-out-up",
"slide-in-from-down",
"slide-out-down",
"slide-in-from-up",
"slide-from-bottom",
"slide-from-top"
);

selectText.style.animation =
"none";

void selectText.offsetWidth;

selectText.style.animation =
"";

}

// =================================
// ◎ 誘技クリアスタンプを完全リセット
// =================================

if(
typeof hideSasoiClearStamp ===
"function"
){

hideSasoiClearStamp();

console.log(
"[Sasoi] 誘技クリアスタンプをリセット"
);

}


// =================================
// ◎ 誘技解放メッセージを完全リセット
// =================================

const unlockMessage =
document.getElementById(
"sasoiUnlockMessage"
);

if(
unlockMessage
){

unlockMessage.classList.remove(
"show"
);

unlockMessage.textContent =
"";

unlockMessage.style.animation =
"none";

void unlockMessage.offsetWidth;

unlockMessage.style.animation =
"";

console.log(
"[Sasoi] 誘技解放メッセージをリセット"
);

}

// =================================
// ゲーム画面を非表示
// =================================

const game =
document.getElementById(
"sasoiGame"
);

if(
game
){

game.style.display =
"none";

}

// =================================
// メニュー画面を表示
// =================================

const menu =
document.getElementById(
"sasoiMenu"
);

if(
menu
){

menu.style.display =
"flex";

}

// =================================
// ◎ メニューのクリア印を最新状態に更新
// =================================

const selectedScoreForClear =
sasoiScoreList[
sasoiSelectedScoreIndex
];

updateSasoiScoreSelectClear(
selectedScoreForClear
);

}

window.resetSasoiToMenu =
resetSasoiToMenu;


// -------------------------------
// 長押しボタン
// -------------------------------

const sasoiTouch =
  document.getElementById(
    "sasoiTouch"
  );

if(sasoiTouch){

sasoiTouch.addEventListener(
  "pointerdown",
  (e)=>{

    e.preventDefault();
    // 停止中や再開前の入力を新しい譜面・再開後の音符に適用しない。
    if(sasoiPaused || (sasoiTrack && e.timeStamp > 0 &&
        e.timeStamp < sasoiTrack.inputSince)) return;


    sasoiTouch.setPointerCapture(
      e.pointerId
    );


    // =================================
    // ボタン色変更
    // =================================


if (true) {
    sasoiTouch.classList.add("active");
}



    // =================================
    // PRESS状態
    // =================================

    sasoiAction =
      "press";


    // =================================
    // 新しいPRESS操作を記録
    // =================================
    //
    // pointerdownした瞬間だけtrue。
    //
    // これをcheckSasoiPress()で消費する。
    //
    // =================================


sasoiPressPending =
  true;


// =================================
// ★ PRESSした瞬間の位置を保存
// =================================

const pressPosition = captureSasoiPressPosition(e.timeStamp);

    // =================================
    // デバッグ表示
    // =================================

    sasoiDebugText.player =
      "PRESS";

    updateSasoiDebug();


    console.log(
      "PRESS"
    );


    // =================================
    // ★ PRESS実操作判定
    // =================================
    //
    // ここでpointerdownした瞬間の
    // 音符位置を判定する。
    //
    // 以前のように
    //
    // PRESS
    // ↓
    // sasoiPressPending=true
    // ↓
    // 音符が13px以内まで来る
    // ↓
    // 成功
    //
    // という遅延判定にはしない。
    //
    // =================================

    checkSasoiPress(pressPosition);

  }
);


function releaseAction(e){

  if(e){

    e.preventDefault();

  }


  // =================================
  // ボタン色を通常状態へ戻す
  // =================================
  //
  // CSSのtransitionによって、
  // 黄色 → 青へフェードして戻る。
  //
  // =================================


if (true) {
    sasoiTouch.classList.remove("active");
}


  // =================================
  // RELEASE状態へ
  // =================================

  sasoiAction =
    "release";


  // =================================
  // ◎発生後の新しいrelease操作
  // =================================

  if(
    sasoiBiteWaiting
  ){

    sasoiBiteReleasePending =
      true;


    // =================================
    // ◎アワセrelease操作の時間確認
    // =================================

    console.log(
      "◎アワセrelease操作",
      "経過時間:",
      Date.now() - sasoiBiteStartTime,
      "ms",
      "開始時刻:",
      sasoiBiteStartTime,
      "現在時刻:",
      Date.now()
    );


    console.log(
      "◎発生後のrelease操作を検出"
    );


    // ---------------------------------
    // ◎アワセ判定
    // ---------------------------------
    //
    // アワセ判定はここだけで行う。
    //
    // ---------------------------------

    console.log(
      "◎ RELEASE → アワセ判定"
    );


    checkSasoiBiteAction();

  }


  sasoiDebugText.player =
    "RELEASE";

  updateSasoiDebug();


  console.log(
    "RELEASE"
  );

}


sasoiTouch.addEventListener(
  "pointerup",
  releaseAction
);


sasoiTouch.addEventListener(
  "pointercancel",
  releaseAction
);


sasoiTouch.addEventListener(
  "pointerleave",
  releaseAction
);

}


// スタート

document
.getElementById("sasoiStartBtn")
.onclick=function(){

// =================================
// ◎ 現在選択中の譜面を確認
// =================================

const selectedScore =
getSelectedSasoiScore();

if(
!selectedScore
){

console.log(
"🎵 スタート失敗：選択中の譜面がありません"
);

return;

}

const unlockStatus =
getSasoiScoreUnlockStatus(
selectedScore.id
);

// =================================
// ◎ 未解放譜面
// =================================

if(
!unlockStatus.unlocked
){

// =================================
// ◎ ロックメッセージを表示状態にする
// =================================
//
// 譜面選択時に表示されていない場合でも、
// スタートボタンを押した時点で
// 必ず現在の解放状態を再確認する。
//
// =================================

showSasoiLockedMessage(
unlockStatus.unlockMessage
);

// =================================
// ◎ ゲームは開始しない
// =================================
//
// 長押しタップボタンは非表示。
//
// =================================

const sasoiTouch =
document.getElementById(
"sasoiTouch"
);

if(
sasoiTouch
){


sasoiTouch.style.display =
  "none";


}

console.log(
"🎵 譜面ロック中：スタートせず",
selectedScore.id
);

return;

}

// =================================
// ◎ 解放済み譜面
// =================================
//
// ★重要
//
// 解放された瞬間に
// メニューに残っているロックメッセージを
// 必ず消去する。
//
// =================================

hideSasoiMenuUnlockMessage();

console.log(
"🎵 譜面解放済み：ロックメッセージを消去",
selectedScore.id
);

// =================================
// ◎ 長押しタップボタンを表示
// =================================

const sasoiTouch =
document.getElementById(
"sasoiTouch"
);

if(
sasoiTouch
){

sasoiTouch.style.display =
"";

console.log(
"🎣 長押しタップボタン：解放済み譜面なので表示"
);

}


// =================================
// ◎ 一時停止ボタンを完全初期化
// =================================

if(
typeof sasoiPauseButtonHideTimer !==
"undefined" &&
sasoiPauseButtonHideTimer
){

clearTimeout(
sasoiPauseButtonHideTimer
);

sasoiPauseButtonHideTimer =
null;

}

const startPauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
startPauseButton
){

startPauseButton.textContent =
"Ⅱ";

startPauseButton.style.display =
"none";

}


document
.getElementById("sasoiMenu")
.style.display="none";


// 連誘技・重誘技でも、開始時に選んだ柄を最後まで維持する。
const gamePanel = document.getElementById("sasoiGame");
gamePanel.style.setProperty(
  "--sasoi-game-pattern",
  selectedScore.background ? 'url("' + selectedScore.background + '")' : "none"
);
gamePanel.style.display="block";

// ---------------------------------
// 右上の譜面番号＋タイトル表示をリセット
// ---------------------------------
//
// リトライ時に前回の
// .is-visible が残らないようにする。
// 中央タイトル演出が終わるまで
// 右上は非表示に戻す。
// ---------------------------------

const sasoiCornerName =
  document.querySelector(
    ".sasoi-score-name"
  );


if(
  sasoiCornerName
){

  sasoiCornerName.classList.remove(
    "is-visible"
  );

  console.log(
    "🎣 右上の譜面番号＋タイトル表示をリセット"
  );

}

// ---------------------------------
// ハイスコア
// ダブルクリックリセットを準備
// ---------------------------------

initSasoiGaugeHighScoreReset();

// ---------------------------------
// プレイ状態を完全リセット
// ---------------------------------

// ---------------------------------
// 前回の判定表示タイマーを停止
// ---------------------------------

clearTimeout(
  showSasoiXJudgement.timer
);

clearTimeout(
  showSasoiActionJudgement.timer
);

showSasoiXJudgement.timer =
  null;

showSasoiActionJudgement.timer =
  null;

// ---------------------------------
// 前回の累計釣果反映タイマーを停止
// ---------------------------------
//
// 前回のHITが残っていても、
// 新しいゲーム開始時には持ち越さない。
// ---------------------------------

if(
  sasoiCatchCountTimer
){

  clearTimeout(
    sasoiCatchCountTimer
  );

  sasoiCatchCountTimer =
    null;

}

// ---------------------------------
// 判定表示を初期化
// ---------------------------------

const sasoiJudgementDisplay =
  document.getElementById(
    "sasoiJudgementDisplay"
  );


if(
  sasoiJudgementDisplay
){

  sasoiJudgementDisplay.textContent =
    "";

  sasoiJudgementDisplay.className =
    "sasoi-judgement-display";

}

// ---------------------------------
// 前回の釣果表示をリセット
// ---------------------------------

const oldCatchResult =
  document.querySelector(
    ".sasoi-catch-result"
  );


if(
  oldCatchResult
){

  oldCatchResult.remove();

}


// ---------------------------------
// 前回プレイ途中の
// ワカサギ投入アニメーションを削除
// ---------------------------------

const catchDisplay =
  document.getElementById(
    "sasoiTotalCatchDisplay"
  );


if(
  catchDisplay
){

  const oldCatchFish =
    catchDisplay.querySelectorAll(
      ".sasoi-catch-fish"
    );


  oldCatchFish.forEach(
    function(fish){

      fish.remove();

    }
  );


  console.log(
    "🎣 前回プレイのワカサギ投入アニメーションをリセット"
  );

}




hideSasoiActionMessage();





// ---------------------------------
// 譜面・プレイ状態
// ---------------------------------

// =================================
// ◎ 現在選択中の譜面をゲームへ反映
// =================================

if(
selectedScore
){

// =================================
// ◎ 組み合わせ譜面か判定
// =================================

const isCombined =
selectedScore.isCombined === true ||
Array.isArray(
selectedScore.charts
);

// =================================
// ◎ 組み合わせ譜面
// =================================

if(
isCombined
){


// ---------------------------------
// 組み合わせプレイを有効化
// ---------------------------------

sasoiCombinedPlay =
  true;


// ---------------------------------
// 組み合わせ譜面の進行位置を
// 最初に戻す
// ---------------------------------

sasoiCombinedChartIndex =
  0;


// ---------------------------------
// 組み合わせ譜面の実データを準備
// ---------------------------------

sasoiCombinedCharts =
  [];


// ---------------------------------
// charts が存在するか確認
// ---------------------------------

if(
  Array.isArray(
    selectedScore.charts
  ) &&
  selectedScore.charts.length > 0
){

  selectedScore.charts.forEach(
    function(chartId){

      const chartData =
        getSasoiScoreById(
          chartId
        );


      // ---------------------------------
      // 譜面データが正常なら追加
      // ---------------------------------

      if(
        chartData &&
        Array.isArray(
          chartData.score
        )
      ){

        sasoiCombinedCharts.push(
          chartData.score
        );


        console.log(
          "🎵 組み合わせ譜面を追加:",
          chartData.id,
          chartData.number,
          chartData.title
        );

      }

      // ---------------------------------
      // 譜面データが取得できない場合
      // ---------------------------------

      else{

        console.log(
          "🎵 組み合わせ譜面の取得失敗:",
          chartId
        );

      }

    }
  );

}


// =================================
// ◎ 組み合わせ譜面チェック
// =================================

if(
  sasoiCombinedCharts.length === 0
){

  console.log(
    "🎵 組み合わせ譜面エラー：再生可能な譜面がありません"
  );


  sasoiCombinedPlay =
    false;


  sasoiCombinedChartIndex =
    0;


  sasoiCombinedCharts =
    [];


  sasoiScore =
    [];


}

else{

  // ---------------------------------
  // 最初の譜面を再生対象にする
  // ---------------------------------

  sasoiScore =
    sasoiCombinedCharts[0];


updateSasoiChartProgressFromScore();

  console.log(
    "🎵 組み合わせ譜面開始:",
    selectedScore.id,
    selectedScore.number,
    selectedScore.title
  );


  console.log(
    "🎵 組み合わせ譜面構成:",
    selectedScore.charts
  );


  console.log(
    "🎵 組み合わせ譜面数:",
    sasoiCombinedCharts.length
  );


  console.log(
    "🎵 現在の組み合わせ譜面:",
    sasoiCombinedChartIndex + 1,
    "/",
    sasoiCombinedCharts.length
  );

}


}

// =================================
// ◎ 通常譜面
// =================================

else{


// ---------------------------------
// 組み合わせ状態を完全解除
// ---------------------------------

sasoiCombinedPlay =
  false;


sasoiCombinedChartIndex =
  0;


sasoiCombinedCharts =
  [];

// ---------------------------------
// 組み合わせ譜面の進行表示を非表示
// ---------------------------------

const chartProgress =
document.getElementById(
"sasoiChartProgress"
);

if(
chartProgress
){

chartProgress.style.display =
"none";

}

// ---------------------------------
// 通常譜面を設定
// ---------------------------------

sasoiScore =
  Array.isArray(
    selectedScore.score
  )
    ? selectedScore.score
    : [];


console.log(
  "🎵 通常譜面開始:",
  selectedScore.id,
  selectedScore.number,
  selectedScore.title
);


}

// =================================
// ◎ 初期画面背景を譜面に合わせて変更
// =================================

applySasoiScoreBackground(
selectedScore
);

updateSasoiGameScoreDisplay();

// =================================
// ◎ ゲーム開始時にも
//    現在の譜面の釣果HIGHを表示
// =================================

updateSasoiCatchRecordHighDisplay();

}



// ---------------------------------

sasoiPlaying = true;

sasoiPaused = false;

sasoiPlaySessionId++;

sasoiIndex = 0;

// =================================
// ◎ 一時停止タイマー情報をリセット
// =================================

sasoiPlayTimerStartedAt =
null;

sasoiPlayTimerDelay =
null;

sasoiPlayTimerRemaining =
null;


// =================================
// ◎ 釣果投入アニメーションを
//    新しいプレイとして開始
// =================================

sasoiCatchAnimationSessionId++;

console.log(
  "🎣 釣果投入セッション更新:",
  sasoiCatchAnimationSessionId
);

// ---------------------------------
// 魚状態
// ---------------------------------

sasoiFishOn = false;

sasoiFishTime = null;


// ---------------------------------
// 誘い・止め状態
// ---------------------------------

sasoiStopReady = false;

sasoiPressStartTime = null;

sasoiHoldTime = null;


// ---------------------------------
// 興味ゲージ
// ---------------------------------
//
// 新しいプレイは必ず0から開始。
// 前回プレイのゲージを持ち越さない。
// ---------------------------------

resetSasoiInterestGauge();

console.log(
  "興味ゲージリセット：新しいプレイ開始"
);

// ---------------------------------
// 釣果合計リセット
// ---------------------------------
//
// 新しいゲーム開始時は0匹から開始。
// ---------------------------------

sasoiTotalCatchCount =
  0;

sasoiCurrentCatchCount = 0;

// ---------------------------------
// 画面の累計釣果表示もリセット
// ---------------------------------

const totalCatchCountDisplay =
  document.getElementById(
    "sasoiTotalCatchCount"
  );


if(
  totalCatchCountDisplay
){

  totalCatchCountDisplay.textContent =
    "0";

}


console.log(
  "🎣 釣果合計リセット：新しいプレイ開始",
  sasoiTotalCatchCount,
  "匹"
);



// ---------------------------------
// ◎ BITE状態
// ---------------------------------
//
// 前回プレイで◎が発生していた場合でも、
// 次のプレイには一切持ち越さない。

sasoiBiteWaiting = false;

sasoiBiteStartTime = null;

sasoiBiteActionAtStart = null;

sasoiBiteReleasePending = false;


// =================================
// ◎ BITE時間切れタイマー開始
// =================================
//
// RELEASEされないまま
// SASOI_BITE_TOO_LATE に到達した場合だけ
// LOSTにする。
//
// =================================

if(
sasoiBiteTimeoutTimer
){

clearTimeout(
sasoiBiteTimeoutTimer
);

sasoiBiteTimeoutTimer =
null;

}

sasoiBiteTimeoutTimer =
setTimeout(
function(){

// ---------------------------------
// すでにBITE待機が終了していたら
// 何もしない
// ---------------------------------

if(
  !sasoiBiteWaiting
){

  sasoiBiteTimeoutTimer =
    null;

  return;

}


// ---------------------------------
// RELEASE済みなら何もしない
// ---------------------------------

if(
  sasoiBiteReleasePending
){

  sasoiBiteTimeoutTimer =
    null;

  return;

}


// ---------------------------------
// 300ms経過
// ---------------------------------

console.log(
  "◎アワセ失敗：遅すぎ",
  Date.now() - sasoiBiteStartTime,
  "ms"
);

console.log(
  "LOST"
);

console.log(
  "魚が逃げた..."
);

showSasoiActionJudgement(
  "LOST"
);


sasoiFishOn =
  false;

sasoiFishTime =
  null;


sasoiBiteWaiting =
  false;

sasoiBiteStartTime =
  null;

sasoiBiteActionAtStart =
  null;

sasoiBiteReleasePending =
  false;


sasoiDebugText.fish =
  "LOST";

updateSasoiDebug();


const tip =
  document.querySelector(
    ".sasoi-tip"
  );


if(tip){

  tip.classList.remove(
    "hit"
  );

}


sasoiHitAnimating =
  false;


if(
  typeof showSasoiMessage ===
  "function"
){

  showSasoiMessage(
    "あっ…魚が逃げてしまいました"
  );

}


sasoiBiteTimeoutTimer =
  null;

},
SASOI_BITE_TOO_LATE
);


// ---------------------------------
// 穂先ブルブル状態
// ---------------------------------
//
// JavaScript側の状態をリセットし、
// 前回プレイで残っている
// 「hit」「fish-on」クラスも解除する。
// ---------------------------------

sasoiHitAnimating =
  false;


const sasoiTip =
  document.querySelector(
    ".sasoi-tip"
  );


if(
  sasoiTip
){

  // ◎発生時のブルブル
  sasoiTip.classList.remove(
    "hit"
  );


  // 魚が掛かったときの大ブルブル
  sasoiTip.classList.remove(
    "fish-on"
  );

}


// ---------------------------------
// 指の操作状態
// ---------------------------------
//
// 新しいプレイは指が離れている状態から開始。

sasoiAction =
  "release";

// ---------------------------------
// 新しいPRESS操作フラグ
// ---------------------------------
//
// 新しいプレイ開始時には
// まだ新しいPRESS操作は発生していない。

sasoiPressPending =
  false;


// =================================
// ★ PRESS操作時の判定情報
// =================================
//
// 実際にPRESSした瞬間の
// 音符との距離を保存する。
//
// checkSasoiHit() が後から呼ばれても、
// 現在位置ではなく
// 「実際に押した瞬間」の位置で
// PERFECT / GOOD / BAD を判定する。
//
// =================================

sasoiPressPendingDistance =
  null;

sasoiPressPendingDifferenceX =
  null;

sasoiPressPendingNoteId =
  null;

console.log(
  "PRESS開始時間リセット"
);


// ---------------------------------
// デバッグ表示を初期化
// ---------------------------------

sasoiDebugText.player = "RELEASE";

sasoiDebugText.note = "NONE";

sasoiDebugText.stop = "OFF";

sasoiDebugText.fish = "OFF";

updateSasoiDebug();



if(sasoiPlayTimer){

clearTimeout(
sasoiPlayTimer
);

sasoiPlayTimer=null;

}


const flow =
document.getElementById("sasoiFlow");


flow.innerHTML="";
sasoiTrack?.animation?.cancel();
sasoiTrack = null;


flow.classList.remove("show");


// =================================
// ◎ 譜面開始
// =================================
//
// 中央タイトルのアニメーションが
// 実際に終了した瞬間に、
//
// ・右上の譜面番号＋タイトル表示
// ・譜面開始
//
// を行う。
// =================================

showSasoiScoreTitleAnimation(
function(){


// ---------------------------------
// プレイ中でなければ開始しない
// ---------------------------------

if(
  !sasoiPlaying
){

  return;

}


// =================================
// ◎ 組み合わせ譜面の場合
// =================================

if(
  sasoiCombinedPlay === true &&
  Array.isArray(sasoiCombinedCharts) &&
  sasoiCombinedCharts.length > 0
){

  const firstChartId =
    selectedScore.charts[0];


  const firstChartData =
    getSasoiScoreById(
      firstChartId
    );


  if(
    !firstChartData
  ){

    console.error(
      "[Sasoi] 最初の組み合わせ譜面データが見つかりません",
      firstChartId
    );

    return;

  }


  // ---------------------------------
  // 最初の通常譜面をDOMへセット
  // ---------------------------------

  const numberDisplay =
    document.getElementById(
      "sasoiGameScoreNumber"
    );


  const titleDisplay =
    document.getElementById(
      "sasoiGameScoreTitle"
    );


  if(
    numberDisplay
  ){

    numberDisplay.textContent =
      firstChartData.number;

  }


  if(
    titleDisplay
  ){

    titleDisplay.textContent =
      firstChartData.title;

  }


  console.log(
    "🎣 組み合わせ譜面：最初の通常譜面へ切り替え"
  );


  console.log(
    "譜面番号:",
    firstChartData.number
  );


  console.log(
    "譜面タイトル:",
    firstChartData.title
  );


  // ---------------------------------
  // 最初の通常譜面タイトルを表示
  // ---------------------------------
  //
  // 第2引数は使用しない。
  // 現在のタイトル表示システムを
  // そのまま利用する。
  // ---------------------------------

  showSasoiScoreTitleAnimation(
    function(){

      // ---------------------------------
      // プレイ中でなければ開始しない
      // ---------------------------------

      if(
        !sasoiPlaying
      ){

        return;

      }


      // ---------------------------------
      // 右上の譜面番号＋タイトルを表示
      // ---------------------------------

      const cornerName =
        document.querySelector(
          ".sasoi-score-name"
        );


      if(
        cornerName
      ){

        cornerName.classList.add(
          "is-visible"
        );


        console.log(
          "🎣 譜面番号＋タイトル：右上表示開始"
        );

      }
      else{

        console.log(
          "🎣 右上表示失敗：.sasoi-score-nameが見つかりません"
        );

      }


      // ---------------------------------
      // 譜面開始
      // ---------------------------------

      console.log(
        "🎵 組み合わせ譜面：最初の通常譜面開始"
      );

// ================================= 
// ◎ 組み合わせ譜面 
// 判定表示0.5秒後自動消去 
// =================================

 startSasoiCombinedJudgementHideTimer();


 playNextSasoiNote( sasoiPlaySessionId );

    }
  );


  return;

}


// =================================
// ◎ 通常譜面
// =================================
//
// 従来処理
// =================================

const cornerName =
  document.querySelector(
    ".sasoi-score-name"
  );


if(
  cornerName
){

  cornerName.classList.add(
    "is-visible"
  );


  console.log(
    "🎣 譜面番号＋タイトル：右上表示開始"
  );

}
else{

  console.log(
    "🎣 右上表示失敗：.sasoi-score-nameが見つかりません"
  );

}


// ---------------------------------
// 譜面開始
// ---------------------------------

console.log(
  "🎵 譜面開始：中央タイトルアニメーション終了"
);


playNextSasoiNote(
  sasoiPlaySessionId
);


},
undefined,
!sasoiCombinedPlay // 組み合わせの総題では霞を出さない
);



// =================================
// 高頻度判定ループ開始
// =================================
//
// setInterval(100ms) は使用しない。
//
// 音符の移動はCSSアニメーションなので、
// 約16msごとに位置を確認する。
// =================================

if(
  sasoiAnimationFrame !== null
){

  cancelAnimationFrame(
    sasoiAnimationFrame
  );

  sasoiAnimationFrame =
    null;

}

// ---------------------------------
// 判定ループ開始
// ---------------------------------

sasoiAnimationFrame =
requestAnimationFrame(
window.sasoiJudgementLoop
);



function hideSasoiPauseButton(){

    if(sasoiPauseButtonHideTimer){

        clearTimeout(sasoiPauseButtonHideTimer);

        sasoiPauseButtonHideTimer = null;
    }

    const pauseButton = document.getElementById("sasoiPauseBtn");

    if(pauseButton){

        pauseButton.style.display = "none";

    }

}



};

// =================================
// 誘いの名人 判定ループ
// =================================

function sasoiJudgementLoop(frameTime){

// ---------------------------------
// プレイ中でなければ終了
// ---------------------------------

if(
!sasoiPlaying
){

sasoiAnimationFrame =
null;

return;

}

// ---------------------------------
// 誘い判定
// --------------------------------

updateSasoiTrack(frameTime);
checkSasoiHit();


// ---------------------------------
// 次フレーム
// ---------------------------------

sasoiAnimationFrame =
requestAnimationFrame(
window.sasoiJudgementLoop
);

}

// =================================
// ◎ 判定ループを外部公開
// =================================

window.sasoiJudgementLoop =
sasoiJudgementLoop;


// =================================
// リトライ
// =================================

document
.getElementById("sasoiRestartBtn")
.onclick=function(){

console.log(
"誘いの名人：リトライ"
);

// =================================
// ◎ 前回の誘技クリア表示を消す
// =================================

if(
typeof hideSasoiClearStamp ===
"function"
){

hideSasoiClearStamp();

}

// =================================
// 現在のプレイを停止
// =================================

stopSasoiCheck();

// =================================
// 一時停止状態を解除
// =================================

sasoiPaused = false;

// =================================
// 一時停止表示を完全解除
// =================================

const pauseDisplay =
document.getElementById(
"sasoiPauseDisplay"
);

if(
pauseDisplay
){

pauseDisplay.style.display =
"none";

}

// =================================
// 一時停止ボタンを通常状態へ戻す
// =================================

const pauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
pauseButton
){

pauseButton.textContent =
"Ⅱ";

}

// =================================
// 現在のプレイタイマーを停止
// =================================

if(
sasoiPlayTimer
){

clearTimeout(
sasoiPlayTimer
);

sasoiPlayTimer =
null;

}

// =================================
// 譜面開始タイマーを停止
// =================================

if(
sasoiScoreStartTimer
){

clearTimeout(
sasoiScoreStartTimer
);

sasoiScoreStartTimer =
null;

}

// =================================
// 中央タイトルアニメーションを完全削除
// =================================

const game =
document.getElementById(
"sasoiGame"
);

if(
game
){

const centerTitle =
game.querySelector(
".sasoi-score-title-animation"
);

if(
centerTitle
){


centerTitle.remove();


}

const centerNumber =
game.querySelector(
".sasoi-score-number-animation"
);

if(
centerNumber
){


centerNumber.remove();


}

}

// =================================
// 右上譜面表示をリセット
// =================================

const cornerName =
document.querySelector(
".sasoi-score-name"
);

if(
cornerName
){

cornerName.classList.remove(
"is-visible"
);

}

// =================================
// スタート処理を再利用
// =================================

const startBtn =
document.getElementById(
"sasoiStartBtn"
);

if(
startBtn
){

// =================================
// ◎ 譜面進行表示をリセット
// =================================
//
// リトライ時に前回の
// 「誘技 001/003」などが
// 残らないようにする。
// 組み合わせ譜面の場合は
// スタート処理側で改めて表示する。
// =================================

const chartProgress =
document.getElementById(
"sasoiChartProgress"
);

if(
chartProgress
){

chartProgress.style.display =
"none";

}

// =================================
// スタート処理
// =================================

startBtn.click();

// =================================
// ◎ リトライ後も一時停止ボタンを強制的に非表示
// =================================

const restartPauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
restartPauseButton
){

restartPauseButton.textContent =
"Ⅱ";

restartPauseButton.style.display =
"none";

}

}

};




// ==========================================
// 戻るボタン
// 譜面選択画面へ戻る確認モーダルを表示
// ==========================================

document
.getElementById("sasoiBackBtn")
.onclick=function(){

  // ----------------------------------------
  // 確認モーダルを取得
  // ----------------------------------------

  const modal =
    document.getElementById(
      "sasoiBackConfirmModal"
    );


  if(
    !modal
  ){

    return;

  }


  // ----------------------------------------
  // モーダルを表示
  // ----------------------------------------

  modal.style.display =
    "flex";

};



// ==========================================
// 戻る確認モーダル
// 「続ける」
// ==========================================

const sasoiBackConfirmCancel =
  document.getElementById(
    "sasoiBackConfirmCancel"
  );


if(
  sasoiBackConfirmCancel
){

  sasoiBackConfirmCancel.onclick =
    function(){

      // --------------------------------------
      // モーダルを閉じる
      // --------------------------------------

      const modal =
        document.getElementById(
          "sasoiBackConfirmModal"
        );


      if(
        modal
      ){

        modal.style.display =
          "none";

      }

    };

}



// ==========================================
// 戻る確認モーダル
// 「戻る」
// ==========================================

const sasoiBackConfirmOK =
document.getElementById(
"sasoiBackConfirmOK"
);

if(
sasoiBackConfirmOK
){

sasoiBackConfirmOK.onclick =
function(){


  // ======================================
  // 戻る確認モーダルを閉じる
  // ======================================

  const modal =
    document.getElementById(
      "sasoiBackConfirmModal"
    );


  if(
    modal
  ){

    modal.style.display =
      "none";

  }


  // ======================================
  // ◎ 誘いの名人を完全停止して
  //    メニューへ戻る
  // ======================================
  //
  // resetSasoiToMenu() の中で
  //
  // ・sasoiPaused = false
  // ・一時停止表示を消す
  // ・一時停止ボタンを通常状態へ戻す
  // ・判定ループ停止
  // ・プレイセッション無効化
  // ・音符削除
  // ・プレイタイマー停止
  // ・中央表示削除
  // ・ゲーム画面非表示
  // ・メニュー表示
  //
  // をまとめて処理する。
  //
  // ======================================

  if(
    typeof resetSasoiToMenu ===
    "function"
  ){

    const celebrate = sasoiClearedSession === sasoiPlaySessionId;
    const release = sasoiRelease?.session === sasoiPlaySessionId ? sasoiRelease : null;
    resetSasoiToMenu();
    if(celebrate) playSasoiMenuClear(release);

  }
  else{

    console.log(
      "⚠️ 戻る処理：resetSasoiToMenu が見つかりません"
    );

  }

};


}


// ==========================================
// 戻る確認モーダル
// モーダル外をタップしたら閉じる
// ==========================================

const sasoiBackConfirmModal =
  document.getElementById(
    "sasoiBackConfirmModal"
  );


const sasoiBackConfirmPanel =
  document.querySelector(
    ".sasoi-back-confirm-panel"
  );


if(
  sasoiBackConfirmModal
){

  sasoiBackConfirmModal.addEventListener(
    "click",
    function(event){

      // --------------------------------------
      // モーダル本体をタップした場合
      // --------------------------------------

      if(
        sasoiBackConfirmPanel &&
        sasoiBackConfirmPanel.contains(
          event.target
        )
      ){

        return;

      }


      // --------------------------------------
      // モーダル外
      // 黒透明部分をタップ
      // --------------------------------------

      sasoiBackConfirmModal.style.display =
        "none";

    }
  );

}

}

// -------------------------------
// 起動
// -------------------------------

document.addEventListener(
  "DOMContentLoaded",
  function(){

    initSasoiNoMeijin();

// =================================
// ◎ 誘いの名人 一時停止ボタン初期設定
// =================================
//
// この処理はゲーム開始時ではなく、
// ページ読み込み時に1回だけ登録する。
//
// リトライしてもイベントリスナーは増えない。
// =================================

const sasoiPauseBtn =
document.getElementById(
"sasoiPauseBtn"
);

const sasoiGameArea =
document.getElementById(
"sasoiGame"
);

// =================================
// 電動リール本体の色変更
// =================================

const sasoiReelBody =
document.querySelector(
".sasoi-weight"
);

const sasoiReelRod =
document.querySelector(
".sasoi-rod"
);

if(
sasoiReelRod
){

sasoiReelRod.style.webkitTapHighlightColor =
"transparent";

}

const sasoiReelBodyColors =
[
  "linear-gradient(to right, #5a0b0b 0%, #8a1717 35%, #b52d2d 55%, #c43a3a 100%)",
  "linear-gradient(to right, #6b1010 0%, #a91f1f 35%, #de3535 55%, #f05252 100%)",
  "linear-gradient(to right, #741313 0%, #c12626 35%, #ec4545 55%, #ff7474 100%)",
  "linear-gradient(to right, #71300d 0%, #b84d16 35%, #ed6f23 55%, #ff9955 100%)",
  "linear-gradient(to right, #7a3608 0%, #c05c10 35%, #f18320 55%, #ffad55 100%)",
  "linear-gradient(to right, #6f4d08 0%, #ad7e12 35%, #d4a82e 55%, #f4d66a 100%)",
  "linear-gradient(to right, #715b19 0%, #b79b45 35%, #dac16b 55%, #f3dda0 100%)",
  "linear-gradient(to right, #594019 0%, #8c6a35 35%, #b68c4f 55%, #d9b878 100%)",
  "linear-gradient(to right, #45494c 0%, #7d8387 35%, #b3b9bd 55%, #e2e5e7 100%)",
  "linear-gradient(to right, #34393d 0%, #687179 35%, #9aa3aa 55%, #cdd5da 100%)",
  "linear-gradient(to right, #111111 0%, #303030 35%, #555555 55%, #7d7d7d 100%)",
  "linear-gradient(to right, #5c6268 0%, #aab1b7 35%, #d9dde0 55%, #ffffff 100%)",
  "linear-gradient(to right, #073c48 0%, #08728a 35%, #12a4bd 55%, #63d9e8 100%)",
  "linear-gradient(to right, #123e63 0%, #1f6fa5 35%, #3f98cf 55%, #80c9ef 100%)",
  "linear-gradient(to right, #102c58 0%, #174c90 35%, #2b70c6 55%, #65a7ee 100%)",
  "linear-gradient(to right, #1a2458 0%, #303f88 35%, #5163b7 55%, #8d9cdd 100%)",
  "linear-gradient(to right, #093c2d 0%, #087858 35%, #12aa7d 55%, #62dcb1 100%)",
  "linear-gradient(to right, #17451b 0%, #2e7a35 35%, #56ad58 55%, #91d88d 100%)",
  "linear-gradient(to right, #35144e 0%, #6b2991 35%, #9951c4 55%, #c98fe6 100%)",
  "linear-gradient(to right, #5c163e 0%, #a02b70 35%, #d45aa3 55%, #f59bd1 100%)"
];

const sasoiReelBodyColorStorageKey =
"sasoiReelBodyColorIndex";

function applySasoiReelBodyColor(
colorIndex
){

const safeColorIndex =
Number.isInteger(
colorIndex
) &&
colorIndex >= 0 &&
colorIndex <
sasoiReelBodyColors.length
?
colorIndex
:
0;

sasoiReelBody.dataset.sasoiReelColorIndex =
String(
safeColorIndex
);

sasoiReelBody.style.setProperty(
"--sasoi-reel-body-gradient",
sasoiReelBodyColors[
safeColorIndex
]
);

sasoiReelRod.style.setProperty(
"--sasoi-reel-body-gradient",
sasoiReelBodyColors[
safeColorIndex
]
);

}

function loadSasoiReelBodyColor(){

try{

const savedColorIndex =
Number(
biteStore.getItem(
sasoiReelBodyColorStorageKey
)
);

applySasoiReelBodyColor(
savedColorIndex
);

}

catch(error){

applySasoiReelBodyColor(
0
);

}

}

function saveSasoiReelBodyColor(
colorIndex
){

try{

biteStore.setItem(
sasoiReelBodyColorStorageKey,
String(
colorIndex
)
);

}

catch(error){

console.log(
"電動リール本体の色保存に失敗:",
error
);

}

}

if(
sasoiReelBody &&
sasoiReelRod
){

loadSasoiReelBodyColor();

let reelBodyTapPointerId =
null;

let reelBodyTapStartX =
0;

let reelBodyTapStartY =
0;

let reelBodyTapMoved =
false;

function isInsideReelBodyTapArea(
event
){

const bodyRect =
sasoiReelBody.getBoundingClientRect();

const hitPadding =
10;

return (
event.clientX >=
bodyRect.left -
hitPadding &&
event.clientX <=
bodyRect.right +
hitPadding &&
event.clientY >=
bodyRect.top -
hitPadding &&
event.clientY <=
bodyRect.bottom +
hitPadding
);

}

sasoiReelRod.addEventListener(
"pointerdown",
function(event){

if(
!isInsideReelBodyTapArea(
event
)
){

return;

}

event.preventDefault();

event.stopPropagation();

event.stopImmediatePropagation();

reelBodyTapPointerId =
event.pointerId;

reelBodyTapStartX =
event.clientX;

reelBodyTapStartY =
event.clientY;

reelBodyTapMoved =
false;

try{

sasoiReelRod.setPointerCapture(
event.pointerId
);

}

catch(error){

console.log(
"電動リール本体の色変更開始失敗:",
error
);

}

}
);

sasoiReelRod.addEventListener(
"pointermove",
function(event){

if(
reelBodyTapPointerId !==
event.pointerId
){

return;

}

const distanceX =
event.clientX -
reelBodyTapStartX;

const distanceY =
event.clientY -
reelBodyTapStartY;

if(
Math.abs(
distanceX
) > 5 ||
Math.abs(
distanceY
) > 5
){

reelBodyTapMoved =
true;

}

}
);

function finishReelBodyColorTap(
event,
changeColor
){

if(
reelBodyTapPointerId !==
event.pointerId
){

return;

}

event.preventDefault();

event.stopPropagation();

event.stopImmediatePropagation();

try{

sasoiReelRod.releasePointerCapture(
event.pointerId
);

}

catch(error){

console.log(
"電動リール本体の色変更終了失敗:",
error
);

}

reelBodyTapPointerId =
null;

if(
changeColor &&
!reelBodyTapMoved
){

const colorCount =
sasoiReelBodyColors.length;

const colorIndex =
(Number(
sasoiReelBody.dataset.sasoiReelColorIndex ||
0
) +
1) %
colorCount;

applySasoiReelBodyColor(
colorIndex
);

saveSasoiReelBodyColor(
colorIndex
);

}

}

sasoiReelRod.addEventListener(
"pointerup",
function(event){

finishReelBodyColorTap(
event,
true
);

}
);

sasoiReelRod.addEventListener(
"pointercancel",
function(event){

finishReelBodyColorTap(
event,
false
);

}
);

}

// =================================
// 一時停止ボタン
// =================================

if(
sasoiPauseBtn
){

sasoiPauseBtn.onclick =
function(event){

event.preventDefault();

event.stopPropagation();

toggleSasoiPause();

};

}

// =================================
// ゲーム画面タップ
// → 中央の釣り穴ライン内だけ
// 一時停止ボタンを表示
// =================================

if(
sasoiGameArea
){

sasoiGameArea.addEventListener(
"pointerdown",
function(event){

// ---------------------------------
// プレイ中でなければ何もしない
// ---------------------------------

if(
!sasoiPlaying
){

return;

}

// ---------------------------------
// 一時停止中は何もしない
// ---------------------------------

if(
sasoiPaused
){

return;

}

// ---------------------------------
// 一時停止ボタン自身
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiPauseBtn")
){

return;

}

// ---------------------------------
// 入力ボタン
//
// sasoiTouch はゲーム操作用なので、
// 一時停止ボタンを表示しない。
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiTouch")
){

return;

}

// ---------------------------------
// リトライボタン
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiRestartBtn")
){

return;

}

// ---------------------------------
// 戻るボタン
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiBackBtn")
){

return;

}

// =================================
// モーダル内のタップは除外
// =================================

// ---------------------------------
// 戻る確認モーダル
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiBackConfirmModal")
){

return;

}

// ---------------------------------
// HIGHリセット確認モーダル
// ---------------------------------

if(
event.target.closest &&
event.target.closest("#sasoiHighScoreResetModal")
){

return;

}

// =================================
// 中央の釣り穴ライン範囲を取得
// =================================
//
// CSSの
//
// .sasoi-center-line
//
// 実際の表示位置・サイズを取得する。
// =================================

const sasoiCenterLine =
document.querySelector(
".sasoi-center-line"
);

// ---------------------------------
// 中央ラインが存在しなければ終了
// ---------------------------------

if(
!sasoiCenterLine
){

return;

}

// =================================
// タップ位置が中央ライン内か確認
// =================================

const centerLineRect =
sasoiCenterLine.getBoundingClientRect();

const tapX =
event.clientX;

const tapY =
event.clientY;

// ---------------------------------
// 中央ラインの外なら何もしない
// ---------------------------------

if(
tapX < centerLineRect.left ||
tapX > centerLineRect.right ||
tapY < centerLineRect.top ||
tapY > centerLineRect.bottom
){

return;

}

// =================================
// 一時停止ボタンを表示
// =================================

if(
sasoiPauseBtn
){

// ---------------------------------
// 既存の自動消去タイマーを解除
// ---------------------------------

if(
sasoiPauseButtonHideTimer
){

clearTimeout(
sasoiPauseButtonHideTimer
);

sasoiPauseButtonHideTimer =
null;

}

// ---------------------------------
// ボタン表示
// ---------------------------------

sasoiPauseBtn.style.display =
"flex";

sasoiPauseBtn.textContent =
"Ⅱ";

// ---------------------------------
// 2秒後に自動消去
// ---------------------------------

sasoiPauseButtonHideTimer =
setTimeout(
function(){

// ---------------------------------
// まだ通常プレイ中なら消す
// ---------------------------------

if(
sasoiPlaying &&
!sasoiPaused
){

sasoiPauseBtn.style.display =
"none";

console.log(
"⏸️ 一時停止ボタン：操作がなかったため自動消去"
);

}

sasoiPauseButtonHideTimer =
null;

},
2000
);

}

console.log(
"⏸️ 中央の釣り穴ライン：一時停止ボタン表示"
);

},
true
);

}

    // -------------------------------
    // 誘いの名人 右クリック禁止
    // -------------------------------

    document.addEventListener(
      "contextmenu",
      function(e){

        if(
          e.target.closest(
            "#SasoiNoMeijinArea"
          )
        ){

          e.preventDefault();

        }

      }
    );



    // 誘いの名人 ON/OFF

    const btn =
    document.getElementById(
      "sasoiToggleBtn"
    );


    const area =
    document.getElementById(
      "SasoiNoMeijinArea"
    );


    if(btn && area){


      const saved =
      biteStore.getItem(
        "sasoiNoMeijinEnabled"
      );


      if(saved === "false"){

        btn.checked = false;

        area.style.display="none";


      }else{

        btn.checked = true;

        area.style.display="flex";

      }



// 起動時は有効な場合だけ先頭の背景を準備。前後の画像はカウンターを開いてから。
function prepareSelectedSasoiBackground(neighbors){
    const selected = window.getSelectedSasoiScore?.();
    if(selected) prepareSasoiBackgrounds(sasoiScoreList.indexOf(selected), neighbors);
}
if(btn.checked) prepareSelectedSasoiBackground(false);

// 魚とフォントは一度だけ準備。完了や失敗を待たずにプレイできる。
let sasoiAssetsRequested = false;
function prepareSasoiAssets(){
    if(!btn.checked){
        sasoiBackgrounds.clear();
        return;
    }
    if(sasoiPlaying) return;
    prepareSelectedSasoiBackground(true);
    if(sasoiAssetsRequested) return;
    sasoiAssetsRequested = true;
    const fish = area.querySelector("#sasoiGaugeFish img");
    if(fish?.decode) fish.decode().catch(()=>{});
    if(document.fonts?.load) document.fonts.load('3px "DSEG7"', '0123456789').catch(()=>{});
}
document.getElementById("soloBtn")?.addEventListener("click", prepareSasoiAssets);
document.getElementById("startBtn")?.addEventListener("click", prepareSasoiAssets);
btn.addEventListener("change", prepareSasoiAssets);

btn.onchange=function(){

// =================================
// ON
// =================================

if(
this.checked
){


// ---------------------------------
// 誘いの名人表示
// ---------------------------------

area.style.display =
  "flex";


// ---------------------------------
// ON状態を保存
// ---------------------------------

biteStore.setItem(
  "sasoiNoMeijinEnabled",
  "true"
);


console.log(
  "🎣 誘いの名人：ON"
);


return;


}

// =================================
// OFF
// =================================
//
// 現在の誘いの名人プレイを
// resetSasoiToMenu() によって
// 完全停止する。
// =================================

console.log(
"🎣 誘いの名人：OFF → プレイ完全停止"
);

// ---------------------------------
// OFF状態を保存
// ---------------------------------

biteStore.setItem(
"sasoiNoMeijinEnabled",
"false"
);

// =================================
// 誘いの名人プレイを完全停止
// =================================
//
// resetSasoiToMenu() 内で、
//
// ・stopSasoiCheck()
// ・旧プレイセッション無効化
// ・流れている譜面削除
// ・プレイタイマー停止
// ・ゲーム画面非表示
// ・メニュー表示
//
// を一括処理する。
// =================================

if(
typeof resetSasoiToMenu ===
"function"
){


resetSasoiToMenu();


}

// =================================
// 誘いの名人関連モーダルを閉じる
// =================================

// ---------------------------------
// 戻る確認モーダル
// ---------------------------------

const sasoiBackConfirmModal =
document.getElementById(
"sasoiBackConfirmModal"
);

if(
sasoiBackConfirmModal
){


sasoiBackConfirmModal.style.display =
  "none";


}

// ---------------------------------
// ハイスコアリセット確認モーダル
// ---------------------------------

const sasoiHighScoreResetModal =
document.getElementById(
"sasoiHighScoreResetModal"
);

if(
sasoiHighScoreResetModal
){


sasoiHighScoreResetModal.style.display =
  "none";


}

// =================================
// 誘いの名人表示エリアを非表示
// =================================

area.style.display =
"none";

console.log(
"🎣 誘いの名人：完全停止 → 初期画面へ戻りました"
);

};



    }


  }
);

// =================================
// PERFECT専用・穂先波紋演出
// =================================

function showSasoiPerfectRipple(){

  const tip =
    document.querySelector(
      ".sasoi-tip"
    );


  if(
    !tip
  ){

    return;

  }


  // ---------------------------------
  // 前回の波紋を削除
  // ---------------------------------

  const oldRipple =
    tip.querySelector(
      ".sasoi-perfect-ripple"
    );


  if(
    oldRipple
  ){

    oldRipple.remove();

  }


  // ---------------------------------
  // 新しい波紋を生成
  // ---------------------------------

  const ripple =
    document.createElement(
      "div"
    );


  ripple.className =
    "sasoi-perfect-ripple";


  // ---------------------------------
  // 穂先○の中を基準に配置
  // ---------------------------------

  tip.appendChild(
    ripple
  );


  // ---------------------------------
  // アニメーション終了後に削除
  // ---------------------------------

  ripple.addEventListener(
    "animationend",
    (event) => {
      // 中心の発光が終わっても、波紋は最後まで残す。
      if(event.pseudoElement) return;
      ripple.remove();

    }
  );

}

// ------------------　ワカサギゲット!!表示共通関数　------------------

function showSasoiActionMessage(message){

  const display =
    document.getElementById(
      "sasoiActionMessage"
    );


  if(
    !display
  ){

    return;

  }


  display.textContent =
    message;


  display.style.display =
    "flex";

}

// ------------------　ワカサギゲット!!表示を消す共通関数　------------------

function hideSasoiActionMessage(){

  const display =
    document.getElementById(
      "sasoiActionMessage"
    );


  if(
    !display
  ){

    return;

  }


  display.textContent =
    "";

  display.style.display =
    "none";

}

// ==================================================================
// 誘技クリア判定共通関数
// ==================================================================

function finalizeSasoiClearResult(){

// =================================
// ◎ 今回プレイした譜面を取得
// =================================

const selectedScore =
typeof getSelectedSasoiScore ===
"function"
? getSelectedSasoiScore()
: null;

if(
!selectedScore ||
!selectedScore.id
){

console.log(
"[Sasoi] 誘技クリア判定失敗：選択譜面なし"
);

return;

}

const sasoiCompletedScoreId =
selectedScore.id;

// =================================
// ◎ 今回確定した釣果
// =================================

const completedCatchCount =
Number(
sasoiTotalCatchCount
) || 0;

console.log(
"[Sasoi] 誘技クリア判定",
"譜面ID:",
sasoiCompletedScoreId,
"確定釣果:",
completedCatchCount
);

// =================================
// ◎ クリア記録関数の確認
// =================================

if(
typeof recordSasoiClearResult !==
"function"
){

console.log(
"[Sasoi] クリア記録関数が見つかりません"
);

return;

}

// =================================
// ◎ 今回のクリア判定・記録
// =================================

const clearResult =
recordSasoiClearResult(
sasoiCompletedScoreId,
completedCatchCount
);

if(
!clearResult
){

console.log(
"[Sasoi] クリア記録結果なし"
);

return;

}

// ==========================================
// ◎ 今回のプレイでクリア条件を達成したか
// ==========================================
//
// isSasoiScoreCleared() は
// 「過去にクリアしたことがあるか」を
// 判断するための関数。
//
// ゲーム終了時のクリア印は、
// 「今回のプレイ」で条件を達成したかを見る。
//
// ==========================================

const isCleared =
clearResult.currentPlayCleared ===
true;

console.log(
"[Sasoi] 今回のプレイのクリア状態:",
sasoiCompletedScoreId,
isCleared,
"過去クリア済み:",
clearResult.alreadyCleared
);

// ==========================================
// ◎ 譜面クリア印を表示
// ==========================================
//
// 今回のプレイで条件達成した場合のみ表示。
//
// ==========================================

if(
isCleared &&
typeof showSasoiClearStamp ===
"function"
){

if (!clearResult.saveFailed) sasoiClearedSession = sasoiPlaySessionId;
showSasoiClearStamp();

}

// ==========================================
// ◎ 解放記録だけ保存できなかった場合、次の条件達成で再試行。
// 解放済みのグループは判定関数内で除外される。
// ==========================================
if( !isCleared || clearResult.saveFailed ) return;

if(
typeof checkSasoiUnlockAfterClear !==
"function"
){

console.log(
"[Sasoi] 解放判定関数が見つかりません"
);

return;

}

const unlockResult =
checkSasoiUnlockAfterClear(
sasoiCompletedScoreId
);

// =================================
// ◎ 新しい解放が発生した場合
// =================================

if(
unlockResult &&
unlockResult.newlyReleased ===
true
){

console.log(
"🎉 誘技解放条件達成"
);

console.log(
"[Sasoi] クリアメッセージ:",
unlockResult.clearMessage
);

if(
unlockResult.releaseMessage
){

console.log(
"[Sasoi] 解放メッセージ:",
unlockResult.releaseMessage
);

}

sasoiRelease = {session:sasoiPlaySessionId, ...unlockResult};
showSasoiUnlockAfterStamp(unlockResult.clearMessage, unlockResult.releaseMessage);

}

}


// =================================
// ◎ クリア後のクリア印表示
// =================================

let sasoiStampFade = null;
const SASOI_STAMP_MS = 800;

function playSasoiWoodStamp(stamp, menuStamp = false){
  const cover = document.createElement("div");
  cover.className = "sasoi-stamp-tool";
  cover.setAttribute("aria-hidden","true");
  const block = document.createElement("div");
  block.className = "sasoi-stamp-block";
  cover.append(block);

  // ゴムと木の側面。演出中だけ生成し、終了時にまとめて外す。
  for(let z=1; z<=9; z++){
    const layer = document.createElement("div");
    layer.className = z===9 ? "sasoi-stamp-wood" : "sasoi-stamp-side";
    layer.style.transform = "translateZ("+z+"px)";
    if(z<9) layer.style.background = z<=2 ? "#952119" : z===3 ? "#32180d" : "#6c341c";
    block.append(layer);
  }

  // 持ち手の高さと半径。傾けた時だけ金具と首が見える。
  const profile = [[9,21],[11,22],[13,21],[14,18],[16,17],[18,14],[22,12],
    [29,11],[34,12],[38,15],[43,21],[46,23],[49,23],[52,21],[54,17],[55,15]];
  for(let i=1; i<profile.length; i++){
    const [z0,r0] = profile[i-1], [z1,r1] = profile[i];
    const steps = Math.ceil((z1-z0)/0.65);
    for(let k=1; k<=steps; k++){
      const depth = z0+(z1-z0)*k/steps;
      const r = r0+(r1-r0)*k/steps;
      const ring = document.createElement("i");
      ring.className = "sasoi-stamp-ring";
      ring.style.transform = "translate(-50%,-50%) translateZ("+depth+"px)";
      ring.style.width = ring.style.height = (2*r)+"px";
      ring.style.background = depth<=14
        ? "linear-gradient(112deg,#69411d,#f6d897 28%,#b27a36 60%,#5d3516 85%,#c28b46)"
        : depth>=49
        ? "radial-gradient(ellipse at 32% 25%,#c68950,#a05a2d 42%,#733415 78%,#51250e)"
        : depth>34
        ? "linear-gradient(110deg,#59270e,#9a5124 23%,#623014 63%,#361506 93%)"
        : "linear-gradient(100deg,#381506,#b06c37 24%,#7d3e1b 53%,#391709 85%,#502512)";
      block.append(ring);
    }
  }
  if(menuStamp){
    // 台座の幅でメニュー印の縦横比に合わせ、持ち手は真円のまま縮小する。
    const scale = stamp.offsetHeight / 60;
    cover.style.width = (stamp.offsetWidth / scale) + "px";
    cover.style.position = "absolute";
    cover.style.left = (stamp.offsetLeft + stamp.offsetWidth / 2) + "px";
    cover.style.top = "50%";
    cover.style.transform = "translate(-50%,-50%) rotate(-8deg) scale(" +
      scale + ")";
  }
  stamp.after(cover);
  const timing = {duration:SASOI_STAMP_MS, fill:"backwards"};
  const ink = stamp.animate([{opacity:0},{opacity:0,offset:.199},{opacity:1,offset:.2},{opacity:1}], timing);
  function press(ms,z,tilt=0,roll=0,x=0,y=0,easing="linear"){
    const transform = "translate3d("+x+"px,"+y+"px,"+z+"px) rotateZ("+roll+"deg) rotateY("+tilt+"deg)";
    return {offset:ms/SASOI_STAMP_MS, transform, easing};
  }
  // 画面に垂直に押し、右端を支点に左端から持ち上げる。
  const lift = block.animate([
    press(0,350,0,0,0,0,"cubic-bezier(.32,0,.82,.42)"),
    press(160,0), press(310,0,0,0,0,0,"ease-in"),
    press(430,0,21), press(540,8,46,5,3,-6,"ease-in"),
    press(680,71,53,10,52,-77), press(800,158,56,15,120,-219)
  ], timing);
  const motion = cover.animate([{opacity:0},{opacity:1,offset:.08},
    {opacity:1,offset:.82},{opacity:0}], {...timing,fill:"both"});
  // 初回描画が重くても接地を飛ばさず、印影と横判を同じ時間で進める。
  const effects = [ink, lift, motion];
  // 接地の反動はゲーム画面だけに加え、横判と印影はずらさない。
  const game = menuStamp ? stamp.parentElement : document.getElementById("sasoiGame");
  if(game){
    effects.push(game.animate([
      {translate:"0 4px"}, {translate:"0 -2px",offset:.32},
      {translate:"0 1px",offset:.65}, {translate:"0 0"}
    ], {delay:160, duration:130, easing:"ease-out"}));
  }
  for(const effect of effects){
    effect.pause();
    effect.currentTime = 0;
  }
  let elapsed = 0, previous;
  function draw(time){
    if(!cover.isConnected){
      for(const effect of effects) effect.cancel();
      return;
    }
    if(previous !== undefined) elapsed = Math.min(SASOI_STAMP_MS, elapsed + Math.min(time - previous, 50));
    // 描画間隔が開いても接地の瞬間を必ず1回描く。
    if(ink.currentTime < 160 && elapsed >= 160) elapsed = 160;
    previous = time;
    for(const effect of effects) effect.currentTime = elapsed;
    if(elapsed < SASOI_STAMP_MS){
      requestAnimationFrame(draw);
      return;
    }
    cover.remove();
    for(const effect of effects) effect.cancel();
    cover.dispatchEvent(new Event("sasoi-stamp-ended"));
  }
  requestAnimationFrame(draw);
  return cover;
}

// 解放判定・保存は遅らせず、同じ位置に重なる案内だけを印影の後に出す。
function showSasoiUnlockAfterStamp(clearMessage, releaseMessage){
  const stamp = document.getElementById("sasoiClearStamp");
  const session = sasoiPlaySessionId;
  function announce(){
    if(session !== sasoiPlaySessionId) return;
    stamp?.classList.remove("show");
    showSasoiUnlockMessage(clearMessage,releaseMessage);
  }
  if(!stamp?.classList.contains("show")){
    announce();
    return;
  }
  if(!stamp.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    window.sasoiUnlockMessageTimer = setTimeout(announce, 1000);
    return;
  }
  const tool = document.querySelector(".sasoi-stamp-tool");
  if(tool){
    tool.addEventListener("sasoi-stamp-ended", () => showSasoiUnlockAfterStamp(clearMessage, releaseMessage), {once:true});
    return;
  }
  const fade = stamp.animate([{opacity:1},{opacity:0}],
    {delay:450,duration:150,fill:"forwards"});
  sasoiStampFade = fade;
  fade.onfinish = ()=>{
    if(sasoiStampFade !== fade) return;
    sasoiStampFade = null;
    announce();
    fade.cancel();
  };
}

function showSasoiClearStamp(){

const stamp =
document.getElementById(
"sasoiClearStamp"
);

if(
!stamp
){

console.log(
"[Sasoi] 誘技クリア印が見つかりません"
);

return;

}

// ==========================================
// ◎ ゲーム終了後なので
//    タッチボタンを一時的に非表示
// ==========================================

const touchButton =
document.getElementById(
"sasoiTouch"
);

if(
touchButton
){

touchButton.style.display =
"none";

console.log(
"🎮 [Sasoi] ゲーム終了：タッチボタンを非表示"
);

}

// ==========================================
// ◎ 前回の演出を終了してから今回の印影を表示
// ==========================================
hideSasoiClearStamp();
stamp.classList.add("show");
if(stamp.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  playSasoiWoodStamp(stamp);
}

console.log(
"🎮 [Sasoi] 誘技クリア印を表示"
);

}



// =================================
// ◎ クリア後のクリア印表示リトライ・戻るで消す
// =================================

function hideSasoiClearStamp(){
  hideSasoiUnlockMessage();
  sasoiStampFade?.cancel();
  sasoiStampFade = null;
  document.querySelector(".sasoi-stamp-tool")?.remove();

const stamp =
document.getElementById(
"sasoiClearStamp"
);

if(
!stamp
){

return;

}

stamp.classList.remove(
"show"
);

stamp.getAnimations?.().forEach(animation => animation.cancel());

console.log(
"🎮 [Sasoi] 誘技クリア印を消去"
);

}



// =================================
// ◎ ワカサギ投入アニメーション
// =================================
//
// 釣果ケースの中へ
// images/wakasagi.webp を
// 1匹ずつ投入する。
//
// 魚がケースに入った瞬間に
// sasoiTotalCatchCount を +1 する。
//
// ---------------------------------
//
// リトライされた場合は、
// その前のプレイで開始した魚アニメーションを
// 次のプレイへ持ち越さない。
//
// =================================

function showSasoiCatchFishAnimation(
remainingFishCount
){

const currentSessionId =
sasoiCatchAnimationSessionId;

const totalDisplay =
document.getElementById(
"sasoiTotalCatchDisplay"
);

if(
!totalDisplay
){


console.log(
  "🐟 釣果アニメーション失敗：表示エリアなし"
);

return;


}

if(
remainingFishCount <= 0
){


console.log(
  "🐟 釣果アニメーション終了：投入する魚なし"
);

// =================================
// ◎ 釣果0匹の場合
// =================================
//
// 魚アニメーション自体が発生しないため、
// ここではクリア判定を行わない。
//
// 0匹のプレイについては、
// showSasoiCatchResult() が呼ばれない
// ケースで別途確定処理を行う。
// =================================

return;


}

// =================================
// ◎ 古い釣果アニメーションを削除
// =================================

const oldFish =
totalDisplay.querySelector(
".sasoi-catch-fish"
);

if(
oldFish
){


oldFish.remove();


}

// =================================
// ◎ 新しい魚を作成
// =================================

const fish =
document.createElement(
"img"
);

fish.className =
"sasoi-catch-fish";

fish.src =
"images/wakasagi.webp";

fish.alt =
"ワカサギ";

fish.dataset.sessionId =
String(
currentSessionId
);

totalDisplay.appendChild(
fish
);

console.log(
"🐟 ワカサギ投入開始",
"残り:",
remainingFishCount
);

// =================================
// ◎ アニメーション終了
// =================================

fish.addEventListener(
"animationend",
function(){


  // =================================
  // ◎ セッション確認
  // =================================

  if(
    currentSessionId !==
    sasoiCatchAnimationSessionId
  ){

    console.log(
      "🐟 古い釣果アニメーションを破棄"
    );

    fish.remove();

    return;

  }


  // =================================
  // ◎ 釣果を確定
  // =================================

  sasoiTotalCatchCount +=
    1;


  sasoiCurrentCatchCount +=
    1;


  // =================================
  // ◎ 累計釣果表示を更新
  // =================================

  const totalCatchCount =
    document.getElementById(
      "sasoiTotalCatchCount"
    );


  if(
    totalCatchCount
  ){

    totalCatchCount.textContent =
      sasoiTotalCatchCount;

  }


  // =================================
  // ◎ 釣果HIGH更新
  // =================================

  updateSasoiCatchRecordHigh();


  console.log(
    "🎣 釣果確定:",
    "累計:",
    sasoiTotalCatchCount,
    "今回:",
    sasoiCurrentCatchCount
  );


  // =================================
  // ◎ 魚を削除
  // =================================

  fish.remove();


  // =================================
  // ◎ 次の魚
  // =================================

  const nextRemaining =
    remainingFishCount -
    1;


  if(
    nextRemaining >
    0
  ){

    setTimeout(
      function(){

        if(
          currentSessionId !==
          sasoiCatchAnimationSessionId
        ){

          return;

        }


        showSasoiCatchFishAnimation(
          nextRemaining
        );

      },
      120
    );


    return;

  }


  // =================================
  // ◎ 今回の釣果がすべて確定
  // =================================

  console.log(
    "🎣 今回の釣果投入完了",
    "確定釣果:",
    sasoiTotalCatchCount,
    "匹"
  );


// =================================
// ◎ 誘技クリア判定
// =================================

// ---------------------------------
// 組み合わせ譜面の場合
// ---------------------------------
//
// 途中の譜面ではクリア判定しない。
//
// 組み合わせ譜面では、
// 全譜面終了後の釣果投入完了時に
// 累計釣果を使って最終判定する。
//
// ---------------------------------

if(
sasoiCombinedPlay
){

console.log(
"[Sasoi] 組み合わせ譜面：途中の譜面なのでクリア判定を保留"
);

}
else{

finalizeSasoiClearResult();

}


},
{
  once:
    true
}


);

}


const SASOI_CATCH_RECORD_HIGH_KEY =
"sasoiCatchRecordHighScores";

// =================================
// ◎ 現在選択中の譜面IDを取得
// =================================

function getSasoiCatchRecordHighScoreId(){

// ---------------------------------
// 現在選択中の譜面を取得
// ---------------------------------

if(
typeof window.getSelectedSasoiScore !==
"function"
){

console.log(
  "🎣 釣果HIGH：getSelectedSasoiScoreが利用できません"
);

return null;

}

const selectedScore =
window.getSelectedSasoiScore();

// ---------------------------------
// 譜面が存在しない
// ---------------------------------

if(
!selectedScore ||
!selectedScore.id
){

console.log(
  "🎣 釣果HIGH：現在の譜面IDを取得できません"
);

return null;

}

return String(
selectedScore.id
);

}

// =================================
// ◎ 譜面別釣果HIGH一覧を取得
// =================================

function getSasoiCatchRecordHighData(){

const saved =
biteStore.getItem(
SASOI_CATCH_RECORD_HIGH_KEY
);

// ---------------------------------
// 保存データが存在しない
// ---------------------------------

if(
!saved
){

return {};

}

// ---------------------------------
// JSONを復元
// ---------------------------------

try{

const data =
  JSON.parse(
    saved
  );


// ---------------------------------
// データ形式チェック
// ---------------------------------

if(
  !data ||
  typeof data !== "object" ||
  Array.isArray(data)
){

  console.log(
    "🎣 釣果HIGH：保存データ形式が不正です"
  );

  return {};

}


return data;

}

catch(error){

console.log(
  "🎣 釣果HIGH：保存データ読み込み失敗",
  error
);

return {};

}

}

// =================================
// ◎ 現在の譜面の釣果HIGHを取得
// =================================

function getCurrentSasoiCatchRecordHigh(){

const scoreId =
getSasoiCatchRecordHighScoreId();

// ---------------------------------
// 譜面IDが取得できない
// ---------------------------------

if(
!scoreId
){

return 0;

}

const data =
getSasoiCatchRecordHighData();

const highScore =
Number(
data[scoreId]
);

// ---------------------------------
// 保存値が不正
// ---------------------------------

if(
!Number.isFinite(highScore) ||
highScore < 0
){

return 0;

}

return Math.floor(
highScore
);

}

// =================================
// ◎ 現在の譜面の釣果HIGHを表示
// =================================

function updateSasoiCatchRecordHighDisplay(){

const display =
document.getElementById(
"sasoiCatchHighScoreCount"
);

// ---------------------------------
// 表示場所が存在しない
// ---------------------------------

if(
!display
){

console.log(
  "🎣 釣果HIGH表示失敗：sasoiCatchHighScoreCountが見つかりません"
);

return;

}


console.log("🎵 HIGH表示更新時の譜面:", getSelectedSasoiScore()?.id);


// ---------------------------------
// 現在の譜面のHIGHを取得
// ---------------------------------

const highScore =
getCurrentSasoiCatchRecordHigh();

// ---------------------------------
// 表示
// ---------------------------------

display.textContent =
highScore;

console.log(
"🎣 釣果HIGH表示更新：",
highScore,
"匹"
);

}

// =================================
// ◎ 釣果HIGH更新・保存
// =================================
//
// 今回のプレイで実際に釣った匹数
// sasoiCurrentCatchCount
//
// と、現在の譜面のHIGHを比較する。
//
// 今回の釣果 > HIGH
//
// の場合だけ保存する。
//
// =================================

function updateSasoiCatchRecordHigh(){

// ---------------------------------
// 現在の譜面IDを取得
// ---------------------------------

const scoreId =
getSasoiCatchRecordHighScoreId();

if(
!scoreId
){

console.log(
  "🎣 釣果HIGH更新失敗：現在の譜面IDを取得できません"
);

return;

}

// =================================
// ◎ 今回のプレイの釣果数
// =================================

const currentCatch =
Number(
sasoiCurrentCatchCount
) || 0;

// ---------------------------------
// 0未満を防止
// ---------------------------------

if(
currentCatch <
0
){

return;

}

// =================================
// ◎ 現在のHIGHを取得
// =================================

const currentHigh =
getCurrentSasoiCatchRecordHigh();

// =================================
// ◎ HIGHを超えていない
// =================================

if(
currentCatch <=
currentHigh
){

console.log(
  "🎣 釣果HIGH更新なし：",
  "譜面:",
  scoreId,
  "今回:",
  currentCatch,
  "HIGH:",
  currentHigh
);

return;

}

// =================================
// ◎ 譜面別HIGHデータを取得
// =================================

const data =
getSasoiCatchRecordHighData();

// =================================
// ◎ 現在の譜面へ保存
// =================================

data[scoreId] =
currentCatch;

// =================================
// ◎ localStorageへ保存
// =================================

try{

if (!biteStore.setItem(
  SASOI_CATCH_RECORD_HIGH_KEY,
  JSON.stringify(
    data
  )
)) return;

}

catch(error){

console.log(
  "🎣 釣果HIGH保存失敗：",
  error
);

return;

}

// =================================
// ◎ 保存成功後に画面を更新
// =================================

updateSasoiCatchRecordHighDisplay();

// =================================
// ◎ デバッグ
// =================================

console.log(
"🎣 釣果HIGH更新！",
"譜面ID:",
scoreId,
"旧HIGH:",
currentHigh,
"新HIGH:",
currentCatch
);

}






// ==========================================
// ◎ 釣果HIGHリセットモーダル
// ==========================================

function openSasoiCatchHighScoreResetModal(){

const modal =
document.getElementById(
"sasoiCatchHighScoreResetModal"
);

if(
!modal
){

return;

}

// =================================
// ◎ 長押しタップボタンを取得
// =================================

const sasoiTouch =
document.getElementById(
"sasoiTouch"
);

// ---------------------------------
// 長押しタップボタンを非表示
// ---------------------------------

if(
sasoiTouch
){

sasoiTouch.style.display =
"none";

}

// =================================
// ◎ モーダルを表示
// =================================

modal.style.display =
"flex";

}


// ==========================================
// ◎ 釣果HIGHリセットモーダルを閉じる
// ==========================================

function closeSasoiCatchHighScoreResetModal(){

const modal =
document.getElementById(
"sasoiCatchHighScoreResetModal"
);

if(
!modal
){

return;

}

// =================================
// ◎ モーダルを非表示
// =================================

modal.style.display =
"none";

// =================================
// ◎ 長押しタップボタンを取得
// =================================

const sasoiTouch =
document.getElementById(
"sasoiTouch"
);

// ---------------------------------
// 長押しタップボタンを再表示
// ---------------------------------

if(
sasoiTouch
){

sasoiTouch.style.display =
"";

}

}


// ==========================================
// ◎ 現在の譜面の釣果HIGHをリセット
// ==========================================

function resetCurrentSasoiCatchRecordHigh(){

// ---------------------------------
// 現在の譜面ID
// ---------------------------------

const scoreId =
getSasoiCatchRecordHighScoreId();

if(
!scoreId
){


console.log(
  "🎣 釣果HIGHリセット失敗：譜面IDを取得できません"
);

return;


}

// ---------------------------------
// 現在の譜面別HIGHデータを取得
// ---------------------------------

const data =
getSasoiCatchRecordHighData();

// ---------------------------------
// 現在の譜面だけ0にする
// ---------------------------------

data[scoreId] =
0;

// ---------------------------------
// localStorageへ保存
// ---------------------------------

try{


if (!biteStore.setItem(
  SASOI_CATCH_RECORD_HIGH_KEY,
  JSON.stringify(
    data
  )
)) return;


}

catch(error){


console.log(
  "🎣 釣果HIGHリセット保存失敗：",
  error
);

return;


}

// ---------------------------------
// 表示を更新
// ---------------------------------

updateSasoiCatchRecordHighDisplay();

console.log(
"🎣 釣果HIGHリセット：",
"譜面ID:",
scoreId
);

}

// ==========================================
// ◎ 釣果HIGHリセットモーダル初期化
// ==========================================

function initSasoiCatchHighScoreResetModal(){

const display =
document.getElementById(
"sasoiCatchHighScoreDisplay"
);

const modal =
document.getElementById(
"sasoiCatchHighScoreResetModal"
);

const cancelButton =
document.getElementById(
"sasoiCatchHighScoreResetCancel"
);

const okButton =
document.getElementById(
"sasoiCatchHighScoreResetOK"
);

if(
!display ||
!modal ||
!cancelButton ||
!okButton
){


console.log(
  "🎣 釣果HIGHリセットモーダル初期化失敗"
);

return;


}


// =================================
// ◎ ダブルタップ検出
// =================================

let sasoiCatchHighScoreLastTapTime =
  0;


document.addEventListener(
  "touchend",
  function(event){

    const display =
      document.getElementById(
        "sasoiCatchHighScoreDisplay"
      );


    // ---------------------------------
    // 釣果HIGH表示が存在しない場合
    // ---------------------------------

    if(
      !display
    ){

      return;

    }


    // ---------------------------------
    // HIGH表示以外へのタップは無視
    // ---------------------------------

    if(
      !display.contains(
        event.target
      )
    ){

      return;

    }


    const now =
      Date.now();


    const elapsed =
      now -
      sasoiCatchHighScoreLastTapTime;


    // ---------------------------------
    // 350ms以内ならダブルタップ
    // ---------------------------------

    if(
      elapsed > 0 &&
      elapsed < 350
    ){

      event.preventDefault();


      openSasoiCatchHighScoreResetModal();


      sasoiCatchHighScoreLastTapTime =
        0;


      return;

    }


    sasoiCatchHighScoreLastTapTime =
      now;

  },
  {
    passive:false
  }
);


// =================================
// ◎ PC等のダブルクリックにも対応
// =================================

document.addEventListener(
  "dblclick",
  function(event){

    const display =
      document.getElementById(
        "sasoiCatchHighScoreDisplay"
      );


    // ---------------------------------
    // HIGH表示が存在しない場合
    // ---------------------------------

    if(
      !display
    ){

      return;

    }


    // ---------------------------------
    // HIGH表示上でのダブルクリックだけ反応
    // ---------------------------------

    if(
      !display.contains(
        event.target
      )
    ){

      return;

    }


    event.preventDefault();


    openSasoiCatchHighScoreResetModal();

  }
);



// =================================
// ◎ 続ける
// =================================

cancelButton.addEventListener(
"click",
function(){


  closeSasoiCatchHighScoreResetModal();

}


);

// =================================
// ◎ リセット
// =================================

okButton.addEventListener(
"click",
function(){


  resetCurrentSasoiCatchRecordHigh();

  closeSasoiCatchHighScoreResetModal();

}


);

// =================================
// ◎ モーダル外側をタップして閉じる
// =================================

modal.addEventListener(
"click",
function(event){


  if(
    event.target === modal
  ){

    closeSasoiCatchHighScoreResetModal();

  }

}


);

console.log(
"🎣 釣果HIGHリセットモーダル初期化完了"
);

}

// ==========================================
// ◎ 初期化
// ==========================================

document.addEventListener(
"DOMContentLoaded",
function(){


initSasoiCatchHighScoreResetModal();

initSasoiDebugUnlockCommand();

}
);

// ==========================================
// ◎ 全譜面の釣果HIGHをリセット
// ※ デバッグ用
// ==========================================

function resetAllSasoiCatchRecordHigh(){

// ---------------------------------
// 全譜面HIGHデータを取得
// ---------------------------------

const data =
getSasoiCatchRecordHighData();

// ---------------------------------
// 全譜面のHIGHを0にする
// ---------------------------------

Object.keys(
data
).forEach(
function(scoreId){


  data[scoreId] =
    0;

}


);

// ---------------------------------
// localStorageへ保存
// ---------------------------------

try{


if (!biteStore.setItem(
  SASOI_CATCH_RECORD_HIGH_KEY,
  JSON.stringify(
    data
  )
)) return;


}

catch(error){


console.log(
  "🎣 全譜面釣果HIGHリセット保存失敗：",
  error
);

return;


}

// ---------------------------------
// 現在表示中のHIGHを更新
// ---------------------------------

updateSasoiCatchRecordHighDisplay();

console.log(
"🎣 全譜面の釣果HIGHをリセットしました"
);

}

// ==========================================
// ◎ 全譜面の興味ゲージHIGHリセット
// ※ デバッグ用
// ==========================================

function resetAllSasoiGaugeHighScore(){

const allScoreLists = [
typeof sasoiScoreList !== "undefined"
? sasoiScoreList
: [],
typeof sasoiCombinedScoreList !== "undefined"
? sasoiCombinedScoreList
: []
];

let resetCount = 0;

allScoreLists.forEach(function(scoreList){

if(!Array.isArray(scoreList)){
return;
}

scoreList.forEach(function(scoreData){

if(
!scoreData ||
!scoreData.id
){
return;
}

const storageKey =
"sasoiGaugeHighScore_" +
scoreData.id;

if(biteStore.getItem(storageKey) !== null){

if (!biteStore.setItem(
storageKey,
"0"
)) return;

resetCount++;

}

});

});

updateSasoiGaugeHighScoreDisplay();

console.log(
"🎣 全譜面の興味ゲージHIGHをリセットしました：" +
resetCount +
"件"
);

}

window.resetAllSasoiCatchRecordHigh =
resetAllSasoiCatchRecordHigh;

window.resetAllSasoiGaugeHighScore =
resetAllSasoiGaugeHighScore;


// =================================
// ◎ HIT時の釣果表示
// =================================
//
// 興味ゲージ合計値に応じて
//
// 200以上 → トリプル!!!
// 190以上 → ダブル!!
// 160以上 → シングル!
//
// を判定表示する。
//
// =================================

function showSasoiCatchResult(){

  // =================================
  // 興味ゲージ合計表示を取得
  // =================================

  const totalDisplay =
    document.getElementById(
      "sasoiGaugeTotal"
    );


  if(
    !totalDisplay
  ){

    console.log(
      "🎣 釣果表示失敗：sasoiGaugeTotalが見つかりません"
    );

    return;

  }


  // =================================
  // ゲージ合計を取得
  // =================================

  const gauge =
    parseInt(
      totalDisplay.textContent,
      10
    ) || 0;


  console.log(
    "🎣 HIT釣果表示判定",
    "sasoiGaugeTotal:",
    gauge,
    "表示内容:",
    totalDisplay.textContent
  );


  // =================================
  // 160未満
  // =================================

if(
gauge <
160
){


console.log(
  "🎣 釣果表示なし：ゲージ160未満",
  gauge
);


// =================================
// ◎ 釣果0匹としてプレイ結果を確定
// =================================
//
// ゲージ160未満では
// showSasoiCatchFishAnimation() が
// 呼ばれないため、ここで確定する。
//
// =================================

finalizeSasoiClearResult();


return;


}



  // =================================
  // 今回の釣果数
  // =================================

  let currentCatchCount =
    0;


  // =================================
  // 釣果結果文字
  // =================================

  let resultText =
    "";


  // =================================
  // 200以上
  // =================================

  if(
    gauge >=
    200
  ){

    resultText =
      "トリプル!!!";

    currentCatchCount =
      3;

  }


  // =================================
  // 190以上
  // =================================

  else if(
    gauge >=
    190
  ){

    resultText =
      "ダブル!!";

    currentCatchCount =
      2;

  }


  // =================================
  // 160以上
  // =================================

  else if(
    gauge >=
    160
  ){

    resultText =
      "シングル!";

    currentCatchCount =
      1;

  }


  // =================================
  // 判定表示を取得
  // =================================

  const judgement =
    document.getElementById(
      "sasoiJudgementDisplay"
    );


  if(
    !judgement
  ){

    console.log(
      "🎣 釣果表示失敗：sasoiJudgementDisplayが見つかりません"
    );

    return;

  }


  // =================================
  // 既存の釣果表示を削除
  // =================================

  const oldResult =
    document.querySelector(
      ".sasoi-catch-result"
    );


  if(
    oldResult
  ){

    oldResult.remove();

  }


  // =================================
  // 新しい釣果表示を作成
  // =================================

  const result =
    document.createElement(
      "div"
    );


  result.className =
    "sasoi-catch-result";


  // =================================
  // 結果ごとのクラス
  // =================================

  if(
    resultText ===
    "シングル!"
  ){

    result.classList.add(
      "single"
    );

  }

  else if(
    resultText ===
    "ダブル!!"
  ){

    result.classList.add(
      "double"
    );

  }

  else if(
    resultText ===
    "トリプル!!!"
  ){

    result.classList.add(
      "triple"
    );

  }


  result.textContent =
    resultText;


  // =================================
  // 判定表示と同じ親へ追加
  // =================================

  judgement.parentElement.appendChild(
    result
  );


  // =================================
  // デバッグ
  // =================================

  console.log(
    "🎣 釣果表示:",
    resultText,
    "ゲージ合計:",
    gauge
  );


  console.log(
    "🎣 今回の釣果:",
    currentCatchCount,
    "匹"
  );


  // =================================
  // 前回の釣果反映タイマーを停止
  // =================================

  if(
    sasoiCatchCountTimer
  ){

    clearTimeout(
      sasoiCatchCountTimer
    );

    sasoiCatchCountTimer =
      null;

  }


  // =================================
  // 3.5秒後に釣果をケースへ投入
  // =================================

  sasoiCatchCountTimer =
    setTimeout(
      function(){

        showSasoiCatchFishAnimation(
          currentCatchCount
        );


        // ---------------------------------
        // 累計釣果表示を取得
        // ---------------------------------

        const totalCatchCountDisplay =
          document.getElementById(
            "sasoiTotalCatchCount"
          );


        // ---------------------------------
        // 累計釣果表示を更新
        // ---------------------------------

        if(
          totalCatchCountDisplay
        ){

          totalCatchCountDisplay.textContent =
            sasoiTotalCatchCount;

        }


        // ---------------------------------
        // ログ
        // ---------------------------------

        console.log(
          "🎣 4秒経過：現在の累計釣果:",
          sasoiTotalCatchCount,
          "匹"
        );


        // ---------------------------------
        // タイマー終了
        // ---------------------------------

        sasoiCatchCountTimer =
          null;

      },
      3500
    );

}

// =================================
// ◎ 組み合わせ譜面
//    判定表示0.5秒後自動消去
// =================================
//
// 組み合わせ譜面のプレイ開始から
// 10秒経過した時点で、
//
// ・PERFECT / GOOD / BAD
// ・HIT / LOST
// ・1匹ゲット!
// ・ダブル!!
// ・トリプル!!!
//
// の表示だけを消す。
//
// 判定処理そのものは停止しない。
// =================================

let sasoiCombinedJudgementHideTimer =
null;

function startSasoiCombinedJudgementHideTimer(){

// ---------------------------------
// 前回タイマーを停止
// ---------------------------------

if(
sasoiCombinedJudgementHideTimer
){

clearTimeout(
  sasoiCombinedJudgementHideTimer
);

sasoiCombinedJudgementHideTimer =
  null;

}

// ---------------------------------
// 組み合わせ譜面以外は何もしない
// ---------------------------------

if(
sasoiCombinedPlay !== true
){

return;

}

console.log(
"🎣 組み合わせ譜面：判定表示0.5秒後フェードアウト開始"
);

// ---------------------------------
// 0.5秒後にフェードアウト開始
// ---------------------------------

sasoiCombinedJudgementHideTimer =
setTimeout(
function(){

    // =================================
    // PERFECT / GOOD / BAD / HIT / LOST
    // =================================

    const judgement =
      document.getElementById(
        "sasoiJudgementDisplay"
      );


    if(
      judgement
    ){

      // ---------------------------------
      // フェードアウト準備
      // ---------------------------------

      judgement.style.transition =
        "opacity 0.3s ease";

      judgement.style.opacity =
        "1";


      // ---------------------------------
      // 強制再描画
      // ---------------------------------

      void judgement.offsetWidth;


      // ---------------------------------
      // フェードアウト開始
      // ---------------------------------

      judgement.style.opacity =
        "0";


      // ---------------------------------
      // フェードアウト完了後に初期化
      // ---------------------------------

      setTimeout(
        function(){

          judgement.textContent =
            "";

          judgement.className =
            "sasoi-judgement-display";

          judgement.style.transition =
            "";

          judgement.style.opacity =
            "";

        },
        300
      );

    }


    // =================================
    // 1匹ゲット!
    // シングル!
    // ダブル!!
    // トリプル!!!
    // =================================

    const catchResults =
      document.querySelectorAll(
        ".sasoi-catch-result"
      );


    catchResults.forEach(
      function(result){

        // ---------------------------------
        // フェードアウト準備
        // ---------------------------------

        result.style.transition =
          "opacity 0.3s ease";

        result.style.opacity =
          "1";


        // ---------------------------------
        // 強制再描画
        // ---------------------------------

        void result.offsetWidth;


        // ---------------------------------
        // フェードアウト開始
        // ---------------------------------

        result.style.opacity =
          "0";


        // ---------------------------------
        // フェードアウト完了後に削除
        // ---------------------------------

        setTimeout(
          function(){

            result.remove();

          },
          300
        );

      }
    );


    // ---------------------------------
    // タイマーをリセット
    // ---------------------------------

    sasoiCombinedJudgementHideTimer =
      null;


    console.log(
      "🎣 組み合わせ譜面：判定表示をフェードアウトしました"
    );

  },
  500
);

}


// ------------------　新しいプレイを開始する　------------------

function resetSasoiCatchForNewPlay() {
sasoiTotalCatchCount = 0;
sasoiCurrentCatchCount = 0;


const totalCatchCount = document.getElementById("sasoiTotalCatchCount");
if (totalCatchCount) {
    totalCatchCount.textContent = "0";
}

console.log("[Sasoi] 新しいプレイ開始：釣果をリセットしました");


}


// =================================
// ◎ 誘いの名人 一時停止
// =================================

document.getElementById("SasoiNoMeijinArea").addEventListener("sasoi-request-pause", () => {
  if(!sasoiPlaying) return;
  pauseSasoiGame();
  document.getElementById("sasoiPauseBtn").style.display = "flex";
});

function pauseSasoiGame(){

// ---------------------------------
// すでに一時停止中なら何もしない
// ---------------------------------

if(
sasoiPaused
){


return;


}

// ---------------------------------
// プレイ中でなければ何もしない
// ---------------------------------

if(
!sasoiPlaying
){


return;


}

console.log(
"⏸️ 誘いの名人：一時停止"
);

// ---------------------------------
// 一時停止状態
// ---------------------------------

sasoiPaused =
true;

// =================================
// 次の譜面生成タイマーを停止
// =================================

if(
sasoiPlayTimer
){


// ---------------------------------
// 残り時間を計算
// ---------------------------------

if(
  sasoiPlayTimerStartedAt !== null &&
  sasoiPlayTimerDelay !== null
){

  const elapsed =
    Date.now() -
    sasoiPlayTimerStartedAt;


  sasoiPlayTimerRemaining =
    Math.max(
      1,
      sasoiPlayTimerDelay -
      elapsed
    );

}


clearTimeout(
  sasoiPlayTimer
);


sasoiPlayTimer =
  null;


console.log(
  "⏸️ 次の音符までの残り時間:",
  sasoiPlayTimerRemaining
);


}

// =================================
// 流れている音符を停止
// =================================

const flow =
document.getElementById(
"sasoiFlow"
);

if(
flow
){


// 判定を止めたフレームの位置で帯を固定する。
if(sasoiTrack){
  sasoiTrack.frameTime = null;
  if(sasoiTrack.animation){
    sasoiTrack.animation.pause();
    sasoiTrack.animation.currentTime = sasoiTrack.elapsed;
  }
}


console.log(
  "⏸️ 譜面アニメーション停止"
);

// =================================
// ◎ 譜面番号・譜面名中央表示も停止
// =================================

if(
  typeof pauseSasoiScoreTitleAnimation ===
  "function"
){

  pauseSasoiScoreTitleAnimation();

}


}

// =================================
// 判定ループを停止
// =================================

if(
sasoiAnimationFrame !== null
){


cancelAnimationFrame(
  sasoiAnimationFrame
);


sasoiAnimationFrame =
  null;


sasoiWasAnimationRunning =
  true;


}
else{


sasoiWasAnimationRunning =
  false;


}

// =================================
// 一時停止表示
// =================================

const pauseDisplay =
document.getElementById(
"sasoiPauseDisplay"
);

if(
pauseDisplay
){


pauseDisplay.style.display =
  "flex";


}

// =================================
// ボタン表示変更
// =================================

const pauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
pauseButton
){


pauseButton.textContent =
  "▶";


}

}

// =================================
// ◎ 誘いの名人 再開
// =================================

function resumeSasoiGame(){

// ---------------------------------
// 一時停止中でなければ何もしない
// ---------------------------------

if(
!sasoiPaused
){

return;

}

console.log(
"▶️ 誘いの名人：再開"
);

// ---------------------------------
// 一時停止解除
// ---------------------------------

sasoiPaused =
false;

// =================================
// 流れている音符を再開
// =================================

const flow =
document.getElementById(
"sasoiFlow"
);

if(
flow
){

// 同じ再生位置からブラウザのアニメーションと判定を再開する。
if(sasoiTrack) sasoiTrack.inputSince = performance.now();
if(sasoiTrack?.animation && (sasoiIndex < sasoiTrack.entries.length || sasoiTrack.element.firstElementChild)){
  sasoiTrack.animation.play();
}

console.log(
"▶️ 譜面アニメーション再開"
);

// =================================
// ◎ 譜面番号・譜面名中央表示も再開
// =================================

if(
typeof resumeSasoiScoreTitleAnimation ===
"function"
){

resumeSasoiScoreTitleAnimation();

}

}

// =================================
// 次の音符生成タイマーを再開
// =================================

if(
sasoiPlayTimerRemaining !== null
){

const remaining =
sasoiPlayTimerRemaining;

sasoiPlayTimerRemaining =
null;

sasoiPlayTimerStartedAt =
Date.now();

sasoiPlayTimerDelay =
remaining;

const currentSessionId =
sasoiPlaySessionId;

sasoiPlayTimer =
setTimeout(
function(){


  // ---------------------------------
  // 一時停止中なら実行しない
  // ---------------------------------

  if(
    sasoiPaused
  ){

    return;

  }

  sasoiPlayTimer =
    null;

  sasoiPlayTimerStartedAt =
    null;

  sasoiPlayTimerDelay =
    null;

  window.playNextSasoiNote(
    currentSessionId
  );

},
remaining


);

console.log(
"▶️ 次の音符まで",
remaining,
"ms"
);

}

// =================================
// 判定ループ再開
// =================================
//
// 一時停止時に
// requestAnimationFrame を停止しているため、
// 再開時にもう一度開始する。
// =================================

if(
sasoiPlaying &&
sasoiWasAnimationRunning &&
sasoiAnimationFrame === null
){

console.log(
"▶️ 誘いの名人：判定ループ再開"
);

sasoiAnimationFrame =
requestAnimationFrame(
sasoiJudgementLoop
);

sasoiWasAnimationRunning =
false;

}

// =================================
// 一時停止表示を消す
// =================================

const pauseDisplay =
document.getElementById(
"sasoiPauseDisplay"
);

if(
pauseDisplay
){

pauseDisplay.style.display =
"none";

}

// =================================
// ボタン表示変更
// =================================

const pauseButton =
document.getElementById(
"sasoiPauseBtn"
);

if(
pauseButton
){

pauseButton.textContent =
"Ⅱ";

pauseButton.style.display =
"none";

}

}


// =================================
// ◎ 一時停止ボタン共通処理
// =================================

function toggleSasoiPause(){

if(
sasoiPaused
){


resumeSasoiGame();


}
else{


pauseSasoiGame();


}

}


// =================================
// ◎ 譜面進行表示
// =================================
//
// 例:
//
// 001/003　誘技
// 002/003　誘技
// 003/003　誘技
//
// 通常譜面:
// 001/001　誘技
//
// 組み合わせ譜面:
// charts の現在位置を表示する。
// =================================

function updateSasoiChartProgress(
currentIndex,
totalCount
){

const progress =
document.getElementById(
"sasoiChartProgress"
);

const current =
document.getElementById(
"sasoiChartProgressCurrent"
);

const total =
document.getElementById(
"sasoiChartProgressTotal"
);

const label =
document.getElementById(
"sasoiChartProgressLabel"
);

if(
!progress ||
!current ||
!total ||
!label
){

return;

}

// ---------------------------------
// 通常譜面では非表示
// ---------------------------------

if(
!sasoiCombinedPlay
){

progress.style.display =
  "none";

return;

}

// ---------------------------------
// 異常値対策
// ---------------------------------

if(
!Number.isFinite(currentIndex) ||
!Number.isFinite(totalCount) ||
totalCount <= 0
){

progress.style.display =
  "none";

return;

}

// ---------------------------------
// 001 / 003 の形式にする
// ---------------------------------

current.textContent =
String(currentIndex).padStart(
3,
"0"
);

total.textContent =
String(totalCount).padStart(
3,
"0"
);

label.textContent =
"誘技";

// ---------------------------------
// 表示
// ---------------------------------

progress.style.display =
"flex";

}

// ---------------------------------
// 呼び出し
// ---------------------------------

function updateSasoiChartProgressFromScore(){

if(
!sasoiCombinedPlay
){

const progress =
  document.getElementById(
    "sasoiChartProgress"
  );

if(
  progress
){

  progress.style.display =
    "none";

}

return;

}

if(
!Array.isArray(
sasoiCombinedCharts
) ||
sasoiCombinedCharts.length === 0
){

return;

}

const currentIndex =
sasoiCombinedChartIndex + 1;

const totalCount =
sasoiCombinedCharts.length;

updateSasoiChartProgress(
currentIndex,
totalCount
);

}

// ------------------------------------------------------------------
// 誘技解放JS
// ------------------------------------------------------------------

function showSasoiUnlockMessage(
clearMessage,
releaseMessage
){


const messageElement =
document.getElementById(
"sasoiUnlockMessage"
);

if(
!messageElement
){

console.log(
"[Sasoi] 解放メッセージ表示用要素が見つかりません"
);

return;

}

// =================================
// ◎ 既存の解放メッセージタイマーを解除
// =================================

if(
window.sasoiUnlockMessageTimer
){

clearTimeout(
window.sasoiUnlockMessageTimer
);

window.sasoiUnlockMessageTimer =
null;

}

// =================================
// ◎ 現在の表示を完全に消去
// =================================

messageElement.classList.remove(
"show"
);

messageElement.textContent =
"";

// =================================
// ◎ アニメーション再実行
// =================================

void messageElement.offsetWidth;

// =================================
// ◎ クリアメッセージ表示
// =================================

if(
clearMessage
){

messageElement.textContent =
clearMessage;

messageElement.classList.add(
"show"
);

}

// =================================
// ◎ 解放メッセージ表示予約
// =================================

if(
releaseMessage
){

window.sasoiUnlockMessageTimer =
setTimeout(
function(){

// ---------------------------------
// タイマー実行時に要素が存在するか確認
// ---------------------------------

if(
!messageElement
){

return;

}

// ---------------------------------
// 現在の表示を消去
// ---------------------------------

messageElement.classList.remove(
"show"
);

messageElement.textContent =
"";

void messageElement.offsetWidth;

// ---------------------------------
// 解放メッセージ表示
// ---------------------------------

messageElement.classList.add("is-release");
messageElement.textContent =
releaseMessage;

messageElement.classList.add(
"show"
);

// ---------------------------------
// タイマー情報を解除
// ---------------------------------

window.sasoiUnlockMessageTimer =
null;

},
2500
);

}

}

// =================================
// ◎ 誘技解放表示を完全に消去
// =================================

function hideSasoiUnlockMessage(){

const messageElement =
document.getElementById(
"sasoiUnlockMessage"
);

// ---------------------------------
// 解放メッセージタイマーを解除
// ---------------------------------

if(
window.sasoiUnlockMessageTimer
){

clearTimeout(
window.sasoiUnlockMessageTimer
);

window.sasoiUnlockMessageTimer =
null;

}

// ---------------------------------
// 表示を完全に消去
// ---------------------------------

if(
messageElement
){

messageElement.classList.remove(
"show"
);

messageElement.textContent =
"";

messageElement.classList.remove("is-release");
messageElement.style.opacity =
"";

}

}

function showSasoiLockedMessage(
message
){

const messageElement =
document.getElementById(
"sasoiMenuUnlockMessage"
);

if(
!messageElement
){

console.log(
"[Sasoi] メニュー用ロックメッセージ表示要素が見つかりません"
);

return;

}

// =================================
// ◎ 現在の表示を完全に消去
// =================================

messageElement.classList.remove(
"show"
);

messageElement.textContent =
"";

// =================================
// ◎ アニメーション再実行
// =================================

void messageElement.offsetWidth;

// =================================
// ◎ ロック条件を表示
// =================================

messageElement.textContent =
message ||
"この譜面はまだ解放されていません。";

messageElement.classList.add(
"show"
);

console.log(
"🎵 メニューに譜面ロック条件表示:",
message
);

}

function hideSasoiMenuUnlockMessage(){

const messageElement =
document.getElementById(
"sasoiMenuUnlockMessage"
);

if(
!messageElement
){

return;

}

messageElement.classList.remove(
"show"
);

messageElement.textContent =
"";

}


// =================================
// ◎ 現在選択中の譜面について、今この瞬間の解放状態を画面に反映
// =================================

function updateSasoiSelectedScoreUnlockDisplay(){

const selectedScore =
getSelectedSasoiScore();

if(
!selectedScore
){


hideSasoiMenuUnlockMessage();

return;


}

const unlockStatus =
getSasoiScoreUnlockStatus(
selectedScore.id
);

// =================================
// ◎ 未解放
// =================================

if(
!unlockStatus.unlocked
){


showSasoiLockedMessage(
  unlockStatus.unlockMessage
);


console.log(
  "🎵 現在選択中譜面：未解放",
  selectedScore.id
);


return;


}

// =================================
// ◎ 解放済み
// =================================

hideSasoiMenuUnlockMessage();

console.log(
"🎵 現在選択中譜面：解放済み",
selectedScore.id
);

}





// =================================
// ◎ クリア印更新専用関数
// =================================
// ==========================================
// メニューの「誘技クリア」表示を更新
// ==========================================

function updateSasoiScoreSelectClear(
selectedScore
){

const clearElement =
document.getElementById(
"sasoiScoreSelectClear"
);

// ---------------------------------
// クリア印の要素が存在しない場合
// ---------------------------------

if(
!clearElement
){

console.log(
"🎵 メニュークリア印更新：表示要素がありません"
);

return;

}

// ---------------------------------
// 選択中譜面が存在しない場合
// ---------------------------------

if(
!selectedScore ||
!selectedScore.id
){

clearElement.classList.remove(
"show"
);

console.log(
"🎵 メニュークリア印更新：譜面データがありません"
);

return;

}

// ---------------------------------
// クリア履歴を確認
// ---------------------------------

if(
isSasoiScoreCleared(
selectedScore.id
)
){

clearElement.classList.add(
"show"
);

console.log(
"🎵 メニュークリア印：表示",
selectedScore.id
);

}
else{

clearElement.classList.remove(
"show"
);

console.log(
"🎵 メニュークリア印：非表示",
selectedScore.id
);

}

}


// =========================================
// 誘いの名人
// 隠しコマンド
// 初期メニュー10回タップで
// デバッグリセットボタンを表示
// =========================================

let sasoiDebugTapCount =
0;

// =========================================
// 隠しコマンド初期化
// =========================================

function initSasoiDebugUnlockCommand(){

// ==========================================
// ◎ 隠しコマンド対象エリア
// ==========================================

const commandArea =
document.getElementById(
"sasoiDebugCommandArea"
);

// ==========================================
// ◎ リセットボタン
// ==========================================

const resetBtn =
document.getElementById(
"sasoiDebugUnlockResetBtn"
);

const resetModal =
document.getElementById(
"sasoiDebugResetConfirmModal"
);

const resetCancel =
document.getElementById(
"sasoiDebugResetConfirmCancel"
);

const resetConfirm =
document.getElementById(
"sasoiDebugResetConfirmOK"
);

// ==========================================
// ◎ 要素確認
// ==========================================

if(
!commandArea ||
!resetBtn ||
!resetModal ||
!resetCancel ||
!resetConfirm
){

console.log(
"🎮 隠しコマンド初期化失敗：必要な表示要素がありません"
);

return;

}

// ==========================================
// ◎ 初期状態
// ==========================================

sasoiDebugTapCount =
0;

resetBtn.classList.remove(
"show"
);

resetBtn.addEventListener(
"click",
function(event){

event.preventDefault();
event.stopPropagation();

resetModal.style.display =
"flex";

}
);

resetCancel.addEventListener(
"click",
function(event){

event.preventDefault();
event.stopPropagation();

resetModal.style.display =
"none";

}
);

resetConfirm.addEventListener(
"click",
function(event){

event.preventDefault();
event.stopPropagation();

if(
typeof window.resetSasoiDebugAll !==
"function"
){

console.error(
"🎮 全履歴リセット失敗：リセット処理が見つかりません"
);

return;

}

window.resetSasoiDebugAll();
updateSasoiScoreSelectClear(window.getSelectedSasoiScore());

resetModal.style.display =
"none";

}
);

resetModal.addEventListener(
"click",
function(event){

if(
event.target === resetModal
){

resetModal.style.display =
"none";

}

}
);

// ==========================================
// ◎ タイトル部分のタップを監視
// ==========================================

commandArea.addEventListener(
"pointerdown",
function(){

// ---------------------------------
// ボタン表示済みなら何もしない
// ---------------------------------

if(
resetBtn.classList.contains(
"show"
)
){

return;

}

// ---------------------------------
// タップ回数を加算
// ---------------------------------

sasoiDebugTapCount++;

console.log(
"🎮 隠しコマンドタップ:",
sasoiDebugTapCount,
"/ 10"
);

// =================================
// ◎ 10回到達
// =================================

if(
sasoiDebugTapCount >=
10
){

resetBtn.classList.add(
"show"
);

console.log(
"🎮 隠しコマンド解除：デバッグリセット表示"
);

}

}

);

}

// ---------------------------------　誘いの名人インフォメーションJS　---------------------------------

(function initSasoiInformation() {

  function initialize() {

    const button = document.getElementById("sasoiInfoBtn");
    const modal = document.getElementById("sasoiInfoModal");
    const closeTop = document.getElementById("sasoiInfoCloseTop");
    const closeBottom = document.getElementById("sasoiInfoCloseBottom");
    const infoBody = modal
      ? modal.querySelector(".sasoi-info-body")
      : null;

    // 必要なHTMLが存在しない場合は何もしない
    if (!button || !modal || !closeTop || !closeBottom || !infoBody) {
      return;
    }

// モーダルをゲーム画面の親要素から切り離してbody直下へ移動
document.body.appendChild(modal);

    // 二重初期化を防止
    if (modal.dataset.sasoiInfoInitialized === "true") {
      return;
    }

    modal.dataset.sasoiInfoInitialized = "true";

    let previousOverflow = "";
    let previouslyFocusedElement = null;

    // ---------------------------------
    // アコーディオンをすべて閉じる
    // ---------------------------------

    function resetAccordions() {

      const accordionButtons = infoBody.querySelectorAll(
        ".sasoi-info-accordion"
      );

      accordionButtons.forEach(function (accordionButton) {

        accordionButton.setAttribute("aria-expanded", "false");

        const arrow = accordionButton.querySelector(
          ".sasoi-info-arrow"
        );

        if (arrow) {
          arrow.textContent = "＋";
        }

        const panel = accordionButton.nextElementSibling;

        if (panel && panel.classList.contains("sasoi-info-panel")) {
          panel.hidden = true;
        }

      });

    }

    // ---------------------------------
    // モーダルを開く
    // ---------------------------------

    function openModal() {

      if (modal.classList.contains("sasoi-info-show")) {
        return;
      }

      previouslyFocusedElement = document.activeElement;
      previousOverflow = document.body.style.overflow;

      // 開くたびにアコーディオンを閉じる
      resetAccordions();

      // 説明書を先頭に戻す
      infoBody.scrollTop = 0;

      // 背景ページのスクロールを停止
      document.body.style.overflow = "hidden";

      modal.classList.add("sasoi-info-show");
      modal.setAttribute("aria-hidden", "false");
      button.setAttribute("aria-expanded", "true");

      closeTop.focus();

    }

    // ---------------------------------
    // モーダルを閉じる
    // ---------------------------------

    function closeModal() {

      if (!modal.classList.contains("sasoi-info-show")) {
        return;
      }

      modal.classList.remove("sasoi-info-show");
      modal.setAttribute("aria-hidden", "true");
      button.setAttribute("aria-expanded", "false");

      // 背景ページのスクロール状態を復元
      document.body.style.overflow = previousOverflow;

      // 開く前に操作していた要素へフォーカスを戻す
      if (
        previouslyFocusedElement &&
        typeof previouslyFocusedElement.focus === "function"
      ) {
        previouslyFocusedElement.focus();
      } else {
        button.focus();
      }

    }

    // ---------------------------------
    // アコーディオンの開閉
    // 大見出し・小見出し共通
    // ---------------------------------

    infoBody.addEventListener("click", function (event) {

      const accordionButton = event.target.closest(
        ".sasoi-info-accordion"
      );

      if (
        !accordionButton ||
        !infoBody.contains(accordionButton)
      ) {
        return;
      }

      const panel = accordionButton.nextElementSibling;

      // 対応する本文がない場合は何もしない
      if (
        !panel ||
        !panel.classList.contains("sasoi-info-panel")
      ) {
        return;
      }

      const isExpanded =
        accordionButton.getAttribute("aria-expanded") === "true";

      const shouldExpand = !isExpanded;

      // 開閉状態を更新
      accordionButton.setAttribute(
        "aria-expanded",
        String(shouldExpand)
      );

      panel.hidden = !shouldExpand;

      // ＋ / － を切り替え
      const arrow = accordionButton.querySelector(
        ".sasoi-info-arrow"
      );

      if (arrow) {
        arrow.textContent = shouldExpand ? "－" : "＋";
      }

    });

    // ---------------------------------
    // ボタン操作
    // ---------------------------------

    button.addEventListener("click", openModal);

    closeTop.addEventListener("click", closeModal);

    closeBottom.addEventListener("click", closeModal);

    
// モーダル本体以外をタップしたとき閉じる
modal.addEventListener("pointerdown", function (event) {
  const content = modal.querySelector(".sasoi-info-content");

  if (content && !content.contains(event.target)) {
    closeModal();
  }
});

    // ESCキーで閉じる
    document.addEventListener("keydown", function (event) {

      if (
        event.key === "Escape" &&
        modal.classList.contains("sasoi-info-show")
      ) {
        closeModal();
      }

    });

    // 初期表示はすべて閉じた状態
    resetAccordions();

  }

  // DOMの読み込み状況に応じて初期化
  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );

  } else {

    initialize();

  }

})();

// ---------------------------------　誘いの名人インフォメーションJS　---------------------------------

// ---------------------------------　JS終了地点　---------------------------------

})();

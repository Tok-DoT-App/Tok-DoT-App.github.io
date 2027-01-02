
// =========================================
// 誘いの名人
// タッチボタン自由移動機能
// =========================================
//
// ・ゲーム開始後10秒間だけドラッグ可能
// ・スマホ画面全体を移動範囲とする
// ・既存のPRESS / RELEASE処理には触れない
// ・リトライ時は現在位置を維持
// ・戻る / OFF時は初期位置へ戻す
// ・ゲーム画面の外へ移動可能
//
// =========================================


(function(){

  "use strict";


  // =========================================
  // 設定
  // =========================================

  const MOVE_TIME =
    10000;

  // =========================================
  // 状態
  // =========================================

  let moveEnabled =
    false;

  let moveTimer =
    null;

  let isDragging =
    false;

  let dragPointerId =
    null;

  let dragOffsetX =
    0;

  let dragOffsetY =
    0;

  let dragStartLeft = 0;
  
  let dragStartTop = 0;


  // =========================================
  // 初期位置保存
  // =========================================

  let initialPositionSaved =
    false;

  let initialStyle =
    null;


  // =========================================
  // 元の親要素保存
  // =========================================

  let originalParent =
    null;

  let originalNextSibling =
    null;


  // =========================================
  // ボタン取得
  // =========================================

  function getTouch(){

    return document.getElementById(
      "sasoiTouch"
    );

  }


  // =========================================
  // 初期位置を保存
  // =========================================

  function saveInitialPosition(){

    const touch =
      getTouch();


    if(
      !touch
    ){

      return;

    }


    if(
      initialPositionSaved
    ){

      return;

    }


    // ---------------------------------------
    // 元の親を保存
    // ---------------------------------------

    originalParent =
      touch.parentElement;


    originalNextSibling =
      touch.nextSibling;


    // ---------------------------------------
    // 元のCSSを保存
    // ---------------------------------------

    initialStyle = {

      position:
        touch.style.position,

      left:
        touch.style.left,

      right:
        touch.style.right,

      top:
        touch.style.top,

      bottom:
        touch.style.bottom,

      transform:
        touch.style.transform,

      zIndex:
        touch.style.zIndex

    };


    initialPositionSaved =
      true;


    console.log(
      "🎮 タッチボタン初期位置を保存"
    );

  }


  // =========================================
  // 現在位置を固定位置へ変換
  // =========================================
  //
  // ★重要
  //
  // ゲーム画面の中にあるままだと
  // overflow:hidden等の影響を受ける。
  //
  // そのため一時的にbody直下へ移動する。
  //
  // =========================================

  // body直下に移動したタップボタンは、画面回転後もゲームの位置に合わせる。
  let lastWide = false;
  let portraitPosition = null;

  function wideRail(){
    return document.querySelector(".solo-wide #soloViewRail");
  }

  function positionWideTouch(event){
    const touch = getTouch();
    const game = document.getElementById("sasoiGame");
    if(!touch || touch.parentElement !== document.body || !game?.offsetWidth) return;
    const rail = wideRail();
    const rect = soloAxes.rect(game);
    const scale = rect.width / game.offsetWidth;
    if(rail && !lastWide){
      portraitPosition = {left:touch.offsetLeft, top:touch.offsetTop};
    }
    touch.style.setProperty("--touch-fit", scale);
    let left = touch.offsetLeft, top = touch.offsetTop;
    if(rail){
      if(!lastWide || !touch.dataset.wideMoved){
        left = rect.right - (22 + touch.offsetWidth) * scale;
        top = rect.top + 102 * scale;
      }
    }else if(lastWide || event?.type === "sasoi-layout-change"){
      if(document.body.classList.contains("solo-overview")) portraitPosition = null;
      left = portraitPosition?.left ?? rect.right - 22 * scale - touch.offsetWidth;
      top = portraitPosition?.top ?? rect.top + 102 * scale;
      delete touch.dataset.wideMoved;
    }else return;
    lastWide = !!rail;
    const position = clampPosition(left,top);
    touch.style.left = position.left + "px";
    touch.style.top = position.top + "px";
  }

  function convertToFixedPosition(){

    const touch =
      getTouch();


    if(
      !touch
    ){

      return;

    }


    // ---------------------------------------
    // 現在の画面上の位置を取得
    // ---------------------------------------

    const rect =
      soloAxes.rect(touch);


    // ---------------------------------------
    // 現在位置を保存
    // ---------------------------------------

    const currentLeft =
      rect.left;

    const currentTop =
      rect.top;


    // ---------------------------------------
    // body直下へ移動
    // ---------------------------------------
    //
    // これによってゲーム画面の
    // overflow:hidden等から脱出する。
    //
    // ---------------------------------------

    if(
      touch.parentElement !==
      document.body
    ){

      document.body.appendChild(
        touch
      );

    }


    // ---------------------------------------
    // fixed化
    // ---------------------------------------

    touch.style.position =
      "fixed";

    touch.style.left =
      currentLeft + "px";

    touch.style.top =
      currentTop + "px";

    touch.style.right =
      "auto";

    touch.style.bottom =
      "auto";

    touch.style.transform =
      "none";


    // ---------------------------------------
    // 最前面
    // ---------------------------------------

    touch.style.zIndex =
      "999";


    console.log(
      "🎮 タッチボタン：画面全体移動モードへ移行",
      {
        left:
          currentLeft,

        top:
          currentTop
      }
    );

  }


  // =========================================
  // 画面内に位置を制限
  // =========================================

  function clampPosition(
    left,
    top
  ){

    const touch =
      getTouch();


    if(
      !touch
    ){

      return {

        left:
          left,

        top:
          top

      };

    }


    const rail = wideRail();
    const scale = rail ? parseFloat(touch.style.getPropertyValue("--touch-fit")) || 1 : 1;
    const width = touch.offsetWidth * scale;
    const height = touch.offsetHeight * scale;

    const maxLeft =
      Math.max(
        0,
        (rail ? soloAxes.rect(rail).left - 8 : window.innerWidth) -
        width
      );


    const maxTop =
      Math.max(
        0,
        (soloAxes.turned ? window.innerWidth : window.innerHeight) -
        height
      );


    return {

      left:
        Math.min(
          Math.max(
            0,
            left
          ),
          maxLeft
        ),

      top:
        Math.min(
          Math.max(
            0,
            top
          ),
          maxTop
        )

    };

  }


  // =========================================
  // 移動モード開始
  // =========================================

  function startMoveMode(){

    const touch =
      getTouch();


    if(
      !touch
    ){

      console.log(
        "🎮 タッチボタン移動開始失敗：sasoiTouchがありません"
      );

      return;

    }


    // ---------------------------------------
    // 初期位置保存
    // ---------------------------------------

    saveInitialPosition();


    // ---------------------------------------
    // ★ゲーム画面が表示された後に
    // 現在位置を取得する
    // ---------------------------------------
    //
    // スタート処理とのタイミング差によって
    // display:none状態の座標を取得するのを防ぐ。
    //
    // ---------------------------------------

    requestAnimationFrame(
      function(){

        // -----------------------------------
        // 現在の位置を固定位置へ変換
        // -----------------------------------

        convertToFixedPosition();
      lastWide = !!wideRail();
      portraitPosition = null;
      delete touch.dataset.wideMoved;
      positionWideTouch();


        // -----------------------------------
        // 移動モードON
        // -----------------------------------

        moveEnabled =
          true;


        console.log(
          "🎮 タッチボタン移動モード開始：10秒"
        );


        // -----------------------------------
        // 前回タイマー停止
        // -----------------------------------

        if(
          moveTimer
        ){

          clearTimeout(
            moveTimer
          );

          moveTimer =
            null;

        }


        // -----------------------------------
        // 10秒後に移動モード終了
        // -----------------------------------

        moveTimer =
          setTimeout(
            function(){

              moveEnabled =
                false;

              moveTimer =
                null;

              isDragging =
                false;

              dragPointerId =
                null;


              console.log(
                "🎮 タッチボタン移動モード終了"
              );

            },
            MOVE_TIME
          );

      }
    );

  }


  // =========================================
  // 移動モード終了
  // =========================================

  function stopMoveMode(){

    moveEnabled =
      false;


    isDragging =
      false;


    dragPointerId =
      null;


    if(
      moveTimer
    ){

      clearTimeout(
        moveTimer
      );

      moveTimer =
        null;

    }


    console.log(
      "🎮 タッチボタン移動モード停止"
    );

  }


  // =========================================
  // ドラッグ開始
  // =========================================

  function handlePointerDown(
    event
  ){

    if(
      !moveEnabled
    ){

      return;

    }


    const touch =
      getTouch();


    if(
      !touch
    ){

      return;

    }


    // =====================================
    // 移動モード中だけ
    // 既存PRESS処理を止める
    // =====================================

    event.preventDefault();

    event.stopPropagation();

    event.stopImmediatePropagation();


    dragPointerId =
      event.pointerId;


    const rect =
      soloAxes.rect(touch);


    dragStartLeft = rect.left;
    
    dragStartTop = rect.top;


    dragOffsetX =
      soloAxes.x(event) -
      rect.left;


    dragOffsetY =
      soloAxes.y(event) -
      rect.top;


    isDragging =
      true;


    try{

      touch.setPointerCapture(
        event.pointerId
      );

    }

    catch(error){

      console.log(
        "🎮 setPointerCapture失敗",
        error
      );

    }


    console.log(
      "🎮 タッチボタン：ドラッグ開始"
    );

  }


  // =========================================
  // ドラッグ中
  // =========================================

  function handlePointerMove(
    event
  ){

    if(
      !moveEnabled ||
      !isDragging
    ){

      return;

    }


    if(
      event.pointerId !==
      dragPointerId
    ){

      return;

    }


    const touch =
      getTouch();


    if(
      !touch
    ){

      return;

    }


    event.preventDefault();

    event.stopPropagation();

    event.stopImmediatePropagation();


    let left =
      soloAxes.x(event) -
      dragOffsetX;


    let top =
      soloAxes.y(event) -
      dragOffsetY;


    const position =
      clampPosition(
        left,
        top
      );


    if(wideRail()) touch.dataset.wideMoved = "true";
    touch.style.left =
      position.left + "px";


    touch.style.top =
      position.top + "px";

  }


// =========================================
// ドラッグ終了
// =========================================

function handlePointerUp(
event
){

if(
  !isDragging
){

  return;

}


if(
  event.pointerId !==
  dragPointerId
){

  return;

}


event.preventDefault();

event.stopPropagation();

event.stopImmediatePropagation();


const touch =
  getTouch();


// =========================================
// ★ 指を離した時点の位置を取得
// =========================================

let moved =
  false;


if(
  touch
){

  const finalRect =
    soloAxes.rect(touch);


  // =======================================
  // 開始位置からどれくらい動いたか
  // =======================================

  const moveDistanceX =
    Math.abs(
      finalRect.left -
      dragStartLeft
    );


  const moveDistanceY =
    Math.abs(
      finalRect.top -
      dragStartTop
    );


  // =======================================
  // ★ 5px以上動いていたら
  //    「ボタンを移動した」と判定
  // =======================================

  if(
    moveDistanceX > 5 ||
    moveDistanceY > 5
  ){

    moved =
      true;

  }


  console.log(
    "🎮 タッチボタン移動距離:",
    {
      x:
        moveDistanceX,

      y:
        moveDistanceY,

      moved:
        moved
    }
  );


  // =======================================
  // Pointer Capture解除
  // =======================================

  try{

    touch.releasePointerCapture(
      event.pointerId
    );

  }

  catch(error){

    console.log(
      "🎮 releasePointerCapture失敗",
      error
    );

  }

}


// =========================================
// ドラッグ状態解除
// =========================================

isDragging =
  false;


dragPointerId =
  null;


console.log(
  "🎮 タッチボタン：ドラッグ終了"
);


}


  // =========================================
  // 初期位置へ戻す
  // =========================================

  function resetPosition(){

    const touch =
      getTouch();


    if(
      !touch
    ){

      return;

    }


    stopMoveMode();


    if(
      !initialPositionSaved ||
      !initialStyle
    ){

      return;

    }


    // =====================================
    // 元の親要素へ戻す
    // =====================================

    if(
      originalParent
    ){

      if(
        originalNextSibling &&
        originalNextSibling.parentNode ===
        originalParent
      ){

        originalParent.insertBefore(
          touch,
          originalNextSibling
        );

      }

      else{

        originalParent.appendChild(
          touch
        );

      }

    }


    // =====================================
    // 元のCSSへ戻す
    // =====================================

    touch.style.position =
      initialStyle.position;

    touch.style.left =
      initialStyle.left;

    touch.style.right =
      initialStyle.right;

    touch.style.top =
      initialStyle.top;

    touch.style.bottom =
      initialStyle.bottom;

    touch.style.transform =
      initialStyle.transform;

    touch.style.zIndex =
      initialStyle.zIndex;


    console.log(
      "🎮 タッチボタンを初期位置へリセット"
    );


  }

// =========================================
// ◎ 外部から初期位置リセットを呼べるようにする
// =========================================

window.sasoiResetTouchPosition =
  resetPosition;


// ========================================= // ◎ 外部から初期位置リセットを呼べるようにする // ========================================= window.sasoiResetTouchPosition = resetPosition;



  // =========================================
  // イベント登録
  // =========================================

  function init(){

    const touch =
      getTouch();


    if(
      !touch
    ){

      console.log(
        "🎮 タッチボタン移動機能：sasoiTouchが見つかりません"
      );

      return;

    }


    // ---------------------------------------
    // 初期位置保存
    // ---------------------------------------

    saveInitialPosition();


    // =======================================
    // 移動用イベント
    // =======================================

    touch.addEventListener(
      "pointerdown",
      handlePointerDown,
      true
    );


    touch.addEventListener(
      "pointermove",
      handlePointerMove,
      true
    );


    touch.addEventListener(
      "pointerup",
      handlePointerUp,
      true
    );


    touch.addEventListener(
      "pointercancel",
      handlePointerUp,
      true
    );


    touch.addEventListener(
      "pointerleave",
      handlePointerUp,
      true
    );


// =======================================
// ゲーム開始
// =======================================

const startBtn =
document.getElementById(
"sasoiStartBtn"
);

if(
startBtn
){

startBtn.addEventListener(
"click",
function(){


  // =================================
  // ◎ 実際にゲーム画面が
  //    開始状態になったか確認
  // =================================
  //
  // 以前は
  //
  // window.sasoiPlaying !== true
  //
  // で判定していた。
  //
  // しかし sasoiPlaying が
  // windowオブジェクトに公開されて
  // いない場合、
  //
  // sasoiPlaying = true
  //
  // になっていても
  //
  // window.sasoiPlaying
  //
  // は true にならない。
  //
  // そのため、
  //
  // 「ゲーム未開始」
  //
  // と誤判定され、
  // 10秒間の移動モード自体が
  // 開始されていなかった。
  //
  // =================================
  // ◎ 今回はゲーム画面の表示状態で判定
  // =================================
  //
  // SasoiNoMeijin.jsでは
  //
  // 解放済み
  // ↓
  // sasoiGame.style.display = "block"
  //
  // 未解放
  // ↓
  // スタート処理途中でreturn
  //
  // となっている。
  //
  // したがってゲーム画面が
  // 実際に表示されているかを
  // 判定することで、
  // 未解放スタートを確実に除外できる。
  //
  // =================================

  const game =
    document.getElementById(
      "sasoiGame"
    );


  if(
    !game
  ){

    console.log(
      "🎮 タッチボタン移動開始：ゲーム画面がありません"
    );

    return;

  }


  const gameStyle =
    window.getComputedStyle(
      game
    );


  if(
    gameStyle.display ===
    "none"
  ){

    console.log(
      "🎮 タッチボタン移動開始：ゲーム未開始のため実行しません"
    );

    return;

  }


  // =================================
  // ◎ タッチボタンを取得
  // =================================

  const touch =
    getTouch();


  if(
    !touch
  ){

    console.log(
      "🎮 タッチボタン移動開始：sasoiTouchがありません"
    );

    return;

  }


  // =================================
  // ◎ タッチボタンが非表示の場合
  //    移動モードを開始しない
  // =================================
  //
  // 未解放譜面の場合、
  // SasoiNoMeijin.js側で
  //
  // sasoiTouch.style.display = "none"
  //
  // になるため、
  // ここでも安全確認を行う。
  //
  // =================================

  const touchStyle =
    window.getComputedStyle(
      touch
    );


  if(
    touchStyle.display ===
    "none" ||
    touchStyle.visibility ===
    "hidden"
  ){

    console.log(
      "🎮 タッチボタン移動開始：タッチボタンが非表示のため実行しません"
    );

    return;

  }


  // =================================
  // ◎ ゲーム開始済み
  // =================================
  //
  // ここまで到達した場合、
  //
  // ・ゲーム画面が表示されている
  // ・タッチボタンが表示されている
  //
  // ので、
  // タッチボタン移動モードを開始する。
  //
  // =================================

  console.log(
    "🎮 タッチボタン移動開始：ゲーム開始を確認"
  );


  startMoveMode();

}


);

}


// =======================================
// モーダル表示中
// タッチボタンを一時的に非表示
// =======================================

function hideTouchForModal(){

  const touch =
    getTouch();


  if(
    !touch
  ){

    return;

  }


  touch.style.visibility =
    "hidden";


  console.log(
    "🎮 モーダル表示：タッチボタンを一時非表示"
  );

}


// =======================================
// モーダル終了後
// タッチボタンを再表示
// =======================================

function showTouchAfterModal(){

  const touch =
    getTouch();


  if(
    !touch
  ){

    return;

  }


  touch.style.visibility =
    "";


  console.log(
    "🎮 モーダル終了：タッチボタンを再表示"
  );

}


// =======================================
// 戻るモーダル監視
// =======================================

const backModal =
  document.getElementById(
    "sasoiBackConfirmModal"
  );


if(
  backModal
){

  const backModalObserver =
    new MutationObserver(
      function(){

        const display =
          getComputedStyle(
            backModal
          ).display;


        if(
          display !== "none"
        ){

          hideTouchForModal();

        }

        else{

          showTouchAfterModal();

        }

      }
    );


  backModalObserver.observe(
    backModal,
    {
      attributes:true,

      attributeFilter:[
        "style",
        "class"
      ]

    }
  );

}


// =======================================
// ハイスコアモーダル監視
// =======================================

const highScoreModal =
  document.getElementById(
    "sasoiHighScoreResetModal"
  );


if(
  highScoreModal
){

  const highScoreModalObserver =
    new MutationObserver(
      function(){

        const display =
          getComputedStyle(
            highScoreModal
          ).display;


        if(
          display !== "none"
        ){

          hideTouchForModal();

        }

        else{

          showTouchAfterModal();

        }

      }
    );


  highScoreModalObserver.observe(
    highScoreModal,
    {
      attributes:true,

      attributeFilter:[
        "style",
        "class"
      ]

    }
  );

}

    // =======================================
    // 戻る
    // =======================================

    const backOK =
      document.getElementById(
        "sasoiBackConfirmOK"
      );


    if(
      backOK
    ){

      backOK.addEventListener(
        "click",
        function(){

          resetPosition();

        }
      );

    }


    // =======================================
    // OFF
    // =======================================

    const toggle =
      document.getElementById(
        "sasoiToggleBtn"
      );


    if(
      toggle
    ){

      toggle.addEventListener(
        "change",
        function(){

          if(
            !this.checked
          ){

            resetPosition();

          }

        }
      );

    }


    // =======================================
    // 手動の表示切り替えではブラウザのresizeが発生しない
    document.getElementById("SasoiNoMeijinArea").addEventListener("sasoi-layout-change", positionWideTouch);

    // 画面サイズ変更
    // =======================================

    window.addEventListener(
      "resize",
      function(){

        if(wideRail() || lastWide){
          requestAnimationFrame(positionWideTouch);
          return;
        }

        if(
          !moveEnabled
        ){

          return;

        }


        const touch =
          getTouch();


        if(
          !touch
        ){

          return;

        }


        const rect =
          soloAxes.rect(touch);


        const position =
          clampPosition(
            rect.left,
            rect.top
          );


        touch.style.left =
          position.left + "px";


        touch.style.top =
          position.top + "px";

      }
    );


    console.log(
      "🎮 タッチボタン自由移動機能：初期化完了"
    );

  }


  // =========================================
  // DOM読み込み後
  // =========================================

  if(
    document.readyState ===
    "loading"
  ){

    document.addEventListener(
      "DOMContentLoaded",
      init
    );

  }

  else{

    init();

  }


// =========================================
// ◎ ホーム画面への戻るモーダル対応
// =========================================
//
// ホーム確認モーダルが表示されたら
// タッチボタンを一時的に非表示にする。
//
// モーダルを閉じたら
// タッチボタンを元に戻す。
//
// ※ タッチボタンの位置そのものは変更しない。
// ※ sasoiTouchMove.jsだけで完結。
// =========================================


function updateSasoiTouchForHomeModal(){

  const touch =
    getTouch();


  const homeModal =
    document.getElementById(
      "doubleCounterBackModal"
    );


  if(
    !touch ||
    !homeModal
  ){

    return;

  }


  // =================================
  // ホームモーダルが表示中
  // =================================

  const isVisible =
    window.getComputedStyle(
      homeModal
    ).display !== "none";


  if(
    isVisible
  ){

    // ---------------------------------
    // タッチボタンを非表示
    // ---------------------------------

    touch.style.visibility =
      "hidden";


  }

  else{

    // ---------------------------------
    // モーダルが閉じたら復帰
    // ---------------------------------

    touch.style.visibility =
      "";

  }

}


// =========================================
// ◎ ホームモーダルの表示状態を監視
// =========================================

function initSasoiHomeModalObserver(){

  const homeModal =
    document.getElementById(
      "doubleCounterBackModal"
    );


  if(
    !homeModal
  ){

    console.log(
      "🎮 ホームモーダルが見つかりません"
    );

    return;

  }


  // =================================
  // class / style の変更を監視
  // =================================

  const observer =
    new MutationObserver(
      function(){

        updateSasoiTouchForHomeModal();

      }
    );


  observer.observe(
    homeModal,
    {
      attributes:true,
      attributeFilter:[
        "class",
        "style"
      ]
    }
  );


  // =================================
  // 初期状態も確認
  // =================================

  updateSasoiTouchForHomeModal();


  console.log(
    "🎮 ホームモーダル監視開始"
  );

}


// =========================================
// ◎ DOM読み込み後に監視開始
// =========================================

if(
  document.readyState ===
  "loading"
){

  document.addEventListener(
    "DOMContentLoaded",
    initSasoiHomeModalObserver
  );

}

else{

  initSasoiHomeModalObserver();

}


// =========================================
// ◎ 誘いの名人
// タッチボタンのコンテキストメニュー抑止
// =========================================
//
// 長押し後に指を離した瞬間、Chrome等が
// コンテキストメニューを表示するのを防ぐ。
//
// ※ 自由移動処理・PRESS処理には触れない。
// =========================================

document.addEventListener(
  "contextmenu",
  function(event){

    const touch =
      event.target.closest(
        "#sasoiTouch"
      );


    if(
      !touch
    ){

      return;

    }


    event.preventDefault();

    event.stopPropagation();

  },
  true
);


})();


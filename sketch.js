let video;
let labels = ["BWD","magicbox","empty"];
let classifier;
let currentLabel = "「スキャン開始」を押してください。";
let scanning = false;
let CardText = "ここにカード情報が出ます。";
const modelURL = "https://teachablemachine.withgoogle.com/models/MtGMAU9hM/";

let startButton, stopButton;

function preload() {
  classifier = ml5.imageClassifier(modelURL + "model.json", modelReady);
}

function modelReady() {
  console.log("モデルの読み込み完了");
}

function setup() {
  createCanvas(640, 480);
  textAlign(CENTER, CENTER);
  textSize(24);

  startButton = createButton("スキャン開始");
  stopButton = createButton("スキャン終了");

  stopButton.attribute('disabled', true);
  startButton.mousePressed(startScan);
  stopButton.mousePressed(stopScan);
}


function draw() {
  background(220);

  if (video && scanning) {
    image(video, 160, 120, width/2, height/2);
  }

  textAlign(CENTER, TOP);
  textSize(32);
  textStyle(BOLD);
  fill(255, 0, 200);
  text("甘☆味☆王\nカード検索ツール", width / 2, 10);

  textAlign(CENTER, CENTER);
  textSize(24);
  textStyle(NORMAL);
  fill(40, 40, 40);
  text(currentLabel, width / 2, 100);

  textAlign(CENTER, TOP);
  textSize(20);
  fill(100, 100, 100);
  text(CardText, width / 2, height - 110);
}


function startScan() {
  video = createCapture(VIDEO);  //カメラオン
  video.size(224, 224);          //Teachable Machineに合わせる
  video.hide();

video.elt.onloadeddata = () => {
  console.log("カメラ映像準備完了");
  scanning = true;
  currentLabel = "スキャン中…";
  startButton.attribute('disabled', true);
  stopButton.removeAttribute('disabled');

  // 読み込みの遅れ対策に少し待ってから判別開始
  setTimeout(() => {
    classifyVideo();
  }, 300); // 300msだけ待ってからスタート
};
}

function stopScan() {
  if (video) {
    video.remove();
    video = null;
  }
  scanning = false;
  currentLabel = "スキャン終了";
  startButton.removeAttribute('disabled');
  stopButton.attribute('disabled', true);
}

function classifyVideo() {
  if (video && scanning) {
    classifier.classify(video, gotResult);
  }
}

function gotResult(results, error) {
  console.log("gotResultが呼ばれた");
  console.log("results:", results);
  console.log("error:", error);
  

  if (error) {
    console.warn("! errorが発生しています");
    console.error(error);
    return;
  }

  if (!results || results.length === 0) {
    console.warn("! 結果が空です");
    return;
  }

  const topResult = results[0];  // 一番自信のある結果だけ見る
const label = topResult.label;
 //  const label = results[0].label;
  console.log("ラベル:", label);

  results.forEach((result, i) => {
  console.log(`${i}: ${result.label} (${result.confidence})`);
});
  
  if (label === "BWD") {

    currentLabel = "これはブルーハワイ・ホワイトデザート！";
    CardText = "ブルーハワイ・ホワイトデザート\n氷属性　レベル8　攻撃力3000　守備力2500\n高い攻撃力を誇る伝説のかき氷。\nどんな歯の神経でも粉砕する、その破壊力は計り知れない。"
    
  } else if (label === "magicbox") {

    currentLabel = "これは脂のマジックボックス！";
    CardText = "脂のマジックボックス\n自分及び相手フィールドのスイーツを１体ずつ対象として発動できる。\nその相手のスイーツを破壊する。\nその後、その自分のスイーツのコントロールを相手に移す。"

  } else {

    currentLabel = "カード未登録 or 不明";
    CardText = "ここにカード情報が出ます。";
  }

  // 続けて認識
    setTimeout(() => {
    classifyVideo();
  }, 300);  // 300ms置きに更新
}

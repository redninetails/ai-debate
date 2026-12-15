
// 팝업창 요소 가져오기
const popup = document.getElementById("scenarioPopup");
const closeButton = document.getElementById("closePopup");
const startButton = document.getElementById("startBattle");

// 상황극 카드 가져오기
const scenarioCard = document.querySelector(".scenario-card.featured");

// 상황극 카드를 누르면 팝업 열기
scenarioCard.addEventListener("click", function () {
    popup.classList.add("active");
});

// 닫기 버튼을 누르면 팝업 닫기
closeButton.addEventListener("click", function () {
    popup.classList.remove("active");
});

// 팝업 바깥을 누르면 닫기
popup.addEventListener("click", function (event) {
    if (event.target === popup) {
        popup.classList.remove("active");
    }
});

// ESC 키를 누르면 팝업 닫기
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        popup.classList.remove("active");
    }
});

// 토론 배틀 시작 버튼
startButton.addEventListener("click", function () {
    window.location.href = "scenario.html";
});

// =============================
// 토론 타이머
// =============================

const timerDisplay = document.getElementById("remainingTime");

let remainingSeconds = 600;
let timerInterval = null;

// 타이머 화면 갱신
function updateTimer() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// 타이머 시작
function startTimer() {
    if (timerInterval !== null) return;

    timerInterval = setInterval(function () {

        if (remainingSeconds <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;

            remainingSeconds = 0;
            updateTimer();

            alert("토론 시간이 종료되었습니다!");

            return;
        }

        remainingSeconds--;
        updateTimer();

    }, 1000);
}

// 타이머 초기 표시
updateTimer();

// 토론 화면에 들어오면 타이머 시작
startTimer();

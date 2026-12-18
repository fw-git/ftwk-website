(function () {
  "use strict";

  var stage = document.getElementById("ai-visual-stage");
  if (!stage) return;

  var layerCopy = {
    compute: {
      kicker: "01 / COMPUTE",
      title: "AI 연산 인프라",
      text: "AI 모델을 학습하고 서비스를 실행하는 컴퓨팅 기반입니다.",
    },
    power: {
      kicker: "02 / POWER",
      title: "전력 기반 설비",
      text: "데이터센터 전체에 안정적으로 전력을 공급·관리하는 기반입니다.",
    },
    cooling: {
      kicker: "03 / COOLING",
      title: "냉각 인프라",
      text: "고밀도 연산 장비의 열을 관리해 시설이 안정적으로 작동하도록 돕습니다.",
    },
    network: {
      kicker: "04 / NETWORK",
      title: "고속 네트워크",
      text: "연산 장비와 저장장치, 외부 서비스 사이의 데이터 흐름을 연결합니다.",
    },
    operations: {
      kicker: "05 / OPERATIONS",
      title: "운영·관제",
      text: "설비·장비와 서비스 상태를 통합적으로 살피고 대응하는 운영 영역입니다.",
    },
  };

  var panel = document.querySelector(".ai-layer-copy");
  var controls = document.querySelectorAll(".ai-layer, .ai-hotspot");

  function selectLayer(name) {
    if (!layerCopy[name]) return;
    var copy = layerCopy[name];
    if (panel) {
      panel.querySelector(".ai-layer-kicker").textContent = copy.kicker;
      panel.querySelector("h3").textContent = copy.title;
      panel.querySelector("p").textContent = copy.text;
    }
    stage.dataset.focus = name;
    controls.forEach(function (el) {
      var on = el.dataset.layer === name;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-pressed", String(on));
    });
  }

  controls.forEach(function (button) {
    button.addEventListener("click", function () {
      selectLayer(button.dataset.layer);
    });
  });
})();

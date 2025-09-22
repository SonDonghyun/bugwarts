import React, { useEffect } from "react";

export default function Speech({ text }) {
  useEffect(() => {
    let voices = [];

    // 디바이스에 내장된 voice를 가져온다.
    const setVoiceList = () => {
      voices = window.speechSynthesis.getVoices();
    };

    setVoiceList();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      // voice list가 변경됐을 때 다시 가져오기
      window.speechSynthesis.onvoiceschanged = setVoiceList;
    }

    const speak = (txt) => {
      const lang = "ko-KR";
      const utterThis = new SpeechSynthesisUtterance(txt);

      utterThis.lang = lang;

      // 한국어 voice 찾기 (ko-KR 또는 ko_KR)
      const korVoice = voices.find(
        (elem) => elem.lang === lang || elem.lang === lang.replace("-", "_")
      );

      if (korVoice) {
        utterThis.voice = korVoice;
      } else {
        return; // 한국어 보이스가 없으면 재생 안 함
      }

      window.speechSynthesis.speak(utterThis);
    };

    if (text) speak(text);
  }, [text]);

  return null; // 화면에 아무것도 렌더링하지 않음
}

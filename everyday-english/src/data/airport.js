export const airportScene = {
  id: "airport",
  number: "02",
  chapter: "Gate 18",
  subtitle: "At Check-in",
  label: "机场",
  accent: "#3f6481",
  accentSoft: "#b9cbd7",
  paper: "#f4f0e7",
  intro: {
    eyebrow: "One suitcase, somewhere new",
    english:
      "The departure board clicks over to 10:15. At the check-in desk, you confirm your destination, hand over your suitcase, and collect the small card that begins your journey.",
    chinese:
      "出发信息牌翻到 10:15。在值机柜台确认目的地、托运行李，拿到那张开启旅程的登机牌。"
  },
  focus: "Checking in for a flight",
  vocabulary: [
    {
      word: "boarding pass",
      phonetic: "/ˈbɔːrdɪŋ pæs/",
      part: "n.",
      chinese: "登机牌",
      meaning: "The document that allows you to board a plane.",
      example: "May I see your passport and boarding pass?"
    },
    {
      word: "carry-on",
      phonetic: "/ˈkæri ɑːn/",
      part: "n.",
      chinese: "随身行李",
      meaning: "A small bag you keep with you on the plane.",
      example: "You can put one carry-on under the seat."
    },
    {
      word: "overweight",
      phonetic: "/ˌoʊvərˈweɪt/",
      part: "adj.",
      chinese: "超重的",
      meaning: "Heavier than the allowed limit.",
      example: "My suitcase is two kilos overweight."
    },
    {
      word: "departure",
      phonetic: "/dɪˈpɑːrtʃər/",
      part: "n.",
      chinese: "出发；离港",
      meaning: "The act of leaving, especially on a journey.",
      example: "The departure gate is on the left."
    }
  ],
  phrases: [
    {
      phrase: "May I see …?",
      chinese: "我可以看一下……吗？",
      usage: "A polite request used at official counters."
    },
    {
      phrase: "Are you checking in any bags?",
      chinese: "您有行李要托运吗？",
      usage: "The usual question at an airline check-in desk."
    },
    {
      phrase: "Have a pleasant flight.",
      chinese: "祝您旅途愉快。",
      usage: "A warm, standard send-off at the airport."
    }
  ],
  characters: {
    daniel: {
      name: "Daniel",
      role: "Passenger",
      color: "#876547"
    },
    amara: {
      name: "Amara",
      role: "Check-in agent",
      color: "#355b74"
    }
  },
  dialogue: [
    {
      speaker: "amara",
      en: "Good morning. May I see your passport and booking confirmation?",
      zh: "早上好。可以出示您的护照和订票确认单吗？"
    },
    {
      speaker: "daniel",
      en: "Here you go. I'm flying to London.",
      zh: "给您。我要飞往伦敦。"
    },
    {
      speaker: "amara",
      en: "Thank you. Are you checking in any bags?",
      zh: "谢谢。您有行李要托运吗？"
    },
    {
      speaker: "daniel",
      en: "Yes, just this suitcase.",
      zh: "有，就这个行李箱。"
    },
    {
      speaker: "amara",
      en: "Please place it on the scale. It's two kilos over, I'm afraid.",
      zh: "请把它放上传送带。很抱歉，它超重两公斤。"
    },
    {
      speaker: "daniel",
      en: "Oh, no. How much would the extra fee be?",
      zh: "哦，不会吧。超重费是多少？"
    },
    {
      speaker: "amara",
      en: "It's thirty dollars, or you could move a few things to your carry-on.",
      zh: "三十美元。或者您可以把一些东西移到随身行李里。"
    },
    {
      speaker: "daniel",
      en: "I'll move a few things. Thank you for the tip.",
      zh: "我把几样东西挪一下。谢谢提醒。"
    },
    {
      speaker: "amara",
      en: "All set. Here's your boarding pass. Boarding begins at 10:15, Gate 18.",
      zh: "都办好了。这是您的登机牌。10:15 开始在 18 号登机口登机。"
    },
    {
      speaker: "daniel",
      en: "Great. Is the gate far from security?",
      zh: "太好了。登机口离安检远吗？"
    },
    {
      speaker: "amara",
      en: "About a ten-minute walk. Have a pleasant flight!",
      zh: "大概走十分钟。祝您旅途愉快！"
    }
  ],
  practice: {
    title: "At the check-in desk",
    intro: "Amara has your booking on screen. Answer naturally and keep the line moving.",
    steps: [
      {
        speaker: "amara",
        prompt: "May I see your passport and booking confirmation?",
        zh: "可以出示您的护照和订票确认单吗？",
        options: [
          {
            text: "Here you go.",
            zh: "给您。",
            correct: true,
            feedback: "非常自然。递东西时 Here you go 比 Give you 地道得多。"
          },
          {
            text: "Yes, I am a passport.",
            zh: "是的，我是一本护照。",
            correct: false,
            feedback: "这里需要把证件递过去，而不是描述自己。"
          },
          {
            text: "No, thank you.",
            zh: "不用了，谢谢。",
            correct: false,
            feedback: "对方需要查看证件，拒绝会让值机无法继续。"
          }
        ]
      },
      {
        speaker: "amara",
        prompt: "Are you checking in any bags?",
        zh: "您有行李要托运吗？",
        options: [
          {
            text: "Yes, just this suitcase.",
            zh: "有，就这个行李箱。",
            correct: true,
            feedback: "清楚说明行李数量，简短自然。"
          },
          {
            text: "Yes, I'm checking in at ten.",
            zh: "是的，我十点办理入住。",
            correct: false,
            feedback: "check in 在机场指托运行李／办理登机，不是酒店入住。"
          },
          {
            text: "The suitcase is very tired.",
            zh: "行李箱很累。",
            correct: false,
            feedback: "答案与是否托运行李无关。"
          }
        ]
      },
      {
        speaker: "amara",
        prompt: "Your bag is two kilos over. How would you like to proceed?",
        zh: "您的行李超重两公斤。您想怎么处理？",
        options: [
          {
            text: "I'll move a few things to my carry-on.",
            zh: "我把几样东西移到随身行李里。",
            correct: true,
            feedback: "回应清楚，也给出了具体解决办法。"
          },
          {
            text: "I'll carry the plane.",
            zh: "我来搬飞机。",
            correct: false,
            feedback: "carry-on 指随身行李，不是去搬飞机。"
          },
          {
            text: "Can I pay by window?",
            zh: "我可以用窗户付款吗？",
            correct: false,
            feedback: "支付用 card 或 cash；window 是窗户或靠窗座位。"
          }
        ]
      }
    ]
  }
};

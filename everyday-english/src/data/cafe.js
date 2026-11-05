export const cafeScene = {
  id: "cafe",
  number: "01",
  chapter: "The Corner Café",
  subtitle: "At the Counter",
  label: "咖啡馆",
  accent: "#b86e3f",
  accentSoft: "#e9c5a3",
  paper: "#fbf2df",
  intro: {
    eyebrow: "A slow morning in the city",
    english:
      "The rain has stopped, the café is warm, and the smell of coffee follows you to the counter. Order something comforting, then find a quiet table by the window.",
    chinese:
      "雨刚停，咖啡馆里暖意融融。点一杯喜欢的咖啡，再在窗边找个安静的位置。"
  },
  focus: "Ordering food and drinks",
  vocabulary: [
    {
      word: "medium",
      phonetic: "/ˈmiːdiəm/",
      part: "adj.",
      chinese: "中等的；中份的",
      meaning: "A middle size between small and large.",
      example: "I'd like a medium latte, please."
    },
    {
      word: "oat milk",
      phonetic: "/ˈoʊt mɪlk/",
      part: "n.",
      chinese: "燕麦奶",
      meaning: "A milk alternative made from oats. A common café option.",
      example: "Could I have my coffee with oat milk?"
    },
    {
      word: "muffin",
      phonetic: "/ˈmʌfɪn/",
      part: "n.",
      chinese: "玛芬蛋糕",
      meaning: "A small, sweet cake, often eaten for breakfast.",
      example: "The blueberry muffin is still warm."
    },
    {
      word: "iced",
      phonetic: "/aɪst/",
      part: "adj.",
      chinese: "加冰的",
      meaning: "Served cold with ice.",
      example: "I'll have an iced coffee today."
    }
  ],
  phrases: [
    {
      phrase: "Could I have …?",
      chinese: "请给我……好吗？",
      usage: "A polite way to order food or ask for something."
    },
    {
      phrase: "Would you like …?",
      chinese: "您想要……吗？",
      usage: "A friendly offer, especially in shops and cafés."
    },
    {
      phrase: "That'll be seven fifty.",
      chinese: "一共七块五。",
      usage: "A natural way to tell someone the total price."
    }
  ],
  characters: {
    mia: {
      name: "Mia",
      role: "Customer",
      color: "#8c4f3f"
    },
    leo: {
      name: "Leo",
      role: "Barista",
      color: "#50735d"
    }
  },
  dialogue: [
    {
      speaker: "leo",
      en: "Good morning! What can I get for you today?",
      zh: "早上好！今天想喝点什么？"
    },
    {
      speaker: "mia",
      en: "Hi there. Could I have a medium latte, please?",
      zh: "你好。请给我一杯中杯拿铁。"
    },
    {
      speaker: "leo",
      en: "Of course. Would you like it hot or iced?",
      zh: "当然。您要热的还是冰的？"
    },
    {
      speaker: "mia",
      en: "Hot, please. And could you make it with oat milk?",
      zh: "热的，谢谢。可以用燕麦奶吗？"
    },
    {
      speaker: "leo",
      en: "Absolutely. Anything to eat with that?",
      zh: "没问题。还要配点什么吃的吗？"
    },
    {
      speaker: "mia",
      en: "Just a blueberry muffin, thanks. How much is that?",
      zh: "只要一个蓝莓玛芬，谢谢。一共多少钱？"
    },
    {
      speaker: "leo",
      en: "That'll be seven fifty. Will that be all?",
      zh: "一共七块五。就这些吗？"
    },
    {
      speaker: "mia",
      en: "Yes, that's all. I'll pay by card.",
      zh: "对，就这些。我刷卡。"
    },
    {
      speaker: "leo",
      en: "Perfect. Your name for the cup?",
      zh: "好的。杯子上要写什么名字？"
    },
    {
      speaker: "mia",
      en: "It's Mia. Thank you!",
      zh: "写 Mia 就好。谢谢！"
    }
  ],
  practice: {
    title: "Order like a local",
    intro: "Leo is ready to take your order. Choose the most natural reply.",
    steps: [
      {
        speaker: "leo",
        prompt: "Good morning! What can I get for you?",
        zh: "早上好！请问您想要什么？",
        options: [
          {
            text: "Could I have a medium latte, please?",
            zh: "请给我一杯中杯拿铁。",
            correct: true,
            feedback: "自然、礼貌。Could I have…? 是咖啡店点单最常用的句式。"
          },
          {
            text: "I am a medium latte.",
            zh: "我是一杯中杯拿铁。",
            correct: false,
            feedback: "顺序不对。这里需要点单，而不是说自己是什么。"
          },
          {
            text: "Good night!",
            zh: "晚安！",
            correct: false,
            feedback: "现在是早上。可以说 Good morning。"
          }
        ]
      },
      {
        speaker: "leo",
        prompt: "Would you like it hot or iced?",
        zh: "您要热的还是冰的？",
        options: [
          {
            text: "Hot, please.",
            zh: "热的，谢谢。",
            correct: true,
            feedback: "简洁自然。店员问你选择时，直接说 Hot 或 Iced 就可以。"
          },
          {
            text: "Yes, please.",
            zh: "好的，谢谢。",
            correct: false,
            feedback: "这是一个选择问题，回答 Yes 无法让店员知道你要哪一种。"
          },
          {
            text: "I'm fine.",
            zh: "我很好。",
            correct: false,
            feedback: "店员不是在问你好不好，而是在问温度。"
          }
        ]
      },
      {
        speaker: "leo",
        prompt: "That'll be seven fifty. Will that be all?",
        zh: "一共七块五。就这些吗？",
        options: [
          {
            text: "Yes, that's all. I'll pay by card.",
            zh: "对，就这些。我刷卡。",
            correct: true,
            feedback: "完整自然，同时告诉对方支付方式。"
          },
          {
            text: "No, I am all.",
            zh: "不，我全部。",
            correct: false,
            feedback: "语义不成立。说就这些可以用 That's all。"
          },
          {
            text: "Seven fifty is a card.",
            zh: "七块五是一张卡。",
            correct: false,
            feedback: "这是把价格和支付方式混在了一起。"
          }
        ]
      }
    ]
  }
};

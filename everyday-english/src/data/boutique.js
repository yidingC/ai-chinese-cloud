export const boutiqueScene = {
  id: "boutique",
  number: "03",
  chapter: "A Better Shade",
  subtitle: "At the Boutique",
  label: "服装店",
  accent: "#78614e",
  accentSoft: "#d7c4af",
  paper: "#f9f1e5",
  intro: {
    eyebrow: "The quiet pleasure of finding the one",
    english:
      "Racks of linen and soft wool line the little shop. You find a shirt you like, ask about the fit, step behind the curtain, and see whether it feels like you.",
    chinese:
      "小店里挂满亚麻与柔软羊毛。你找到一件喜欢的衬衫，询问版型，走进试衣间，看看它是否真正适合自己。"
  },
  focus: "Shopping for clothes",
  vocabulary: [
    {
      word: "linen",
      phonetic: "/ˈlɪnən/",
      part: "n.",
      chinese: "亚麻；亚麻布",
      meaning: "A light, natural fabric that is cool in warm weather.",
      example: "This linen shirt is perfect for summer."
    },
    {
      word: "fitting room",
      phonetic: "/ˈfɪtɪŋ ruːm/",
      part: "n.",
      chinese: "试衣间",
      meaning: "A small room where you try on clothes.",
      example: "The fitting room is at the back of the store."
    },
    {
      word: "alterations",
      phonetic: "/ˌɔːltəˈreɪʃənz/",
      part: "n.",
      chinese: "改衣；服装修改",
      meaning: "Small changes made to a garment so it fits better.",
      example: "Alterations are included with this purchase."
    },
    {
      word: "true to size",
      phonetic: "/truː tə saɪz/",
      part: "phrase",
      chinese: "尺码标准",
      meaning: "Fits the size you normally wear.",
      example: "This jacket is true to size."
    }
  ],
  phrases: [
    {
      phrase: "Do you have this in a small?",
      chinese: "这个有小码吗？",
      usage: "Ask for a different size without repeating the item."
    },
    {
      phrase: "Is it true to size?",
      chinese: "尺码标准吗？",
      usage: "Ask whether a garment fits as its size label suggests."
    },
    {
      phrase: "I'll take it.",
      chinese: "我要了。",
      usage: "Tell a shop assistant you have decided to buy something."
    }
  ],
  characters: {
    elena: {
      name: "Elena",
      role: "Shopper",
      color: "#6e7357"
    },
    noah: {
      name: "Noah",
      role: "Shop assistant",
      color: "#8b5e52"
    }
  },
  dialogue: [
    {
      speaker: "noah",
      en: "Hi there! Is there anything I can help you find?",
      zh: "你好！需要我帮您找什么吗？"
    },
    {
      speaker: "elena",
      en: "Yes, please. I'm looking for a linen shirt in a small.",
      zh: "是的，谢谢。我在找一件小码的亚麻衬衫。"
    },
    {
      speaker: "noah",
      en: "Of course. We have this olive one in a small. Would you like to try it on?",
      zh: "好的。这件橄榄绿的有小码。您想试穿吗？"
    },
    {
      speaker: "elena",
      en: "Yes, please. Is it true to size?",
      zh: "好的。它的尺码标准吗？"
    },
    {
      speaker: "noah",
      en: "It is. The fitting room is just at the back, on the left.",
      zh: "是的。试衣间就在后面左侧。"
    },
    {
      speaker: "elena",
      en: "It fits nicely, but the sleeves are a little long.",
      zh: "挺合身，就是袖子有点长。"
    },
    {
      speaker: "noah",
      en: "We can shorten the sleeves for you. Alterations are included.",
      zh: "我们可以帮您改短袖子。修改费用已经包含在内。"
    },
    {
      speaker: "elena",
      en: "That would be great. How long will it take?",
      zh: "那太好了。需要多长时间？"
    },
    {
      speaker: "noah",
      en: "About three days. We can call you when it's ready.",
      zh: "大约三天。准备好后我们可以给您打电话。"
    },
    {
      speaker: "elena",
      en: "Perfect. I'll take it.",
      zh: "太好了。我要了。"
    }
  ],
  practice: {
    title: "Find your fit",
    intro: "Noah is here to help. Choose the reply that keeps the conversation natural.",
    steps: [
      {
        speaker: "noah",
        prompt: "Hi there! Is there anything I can help you find?",
        zh: "你好！需要我帮您找什么吗？",
        options: [
          {
            text: "I'm looking for a linen shirt in a small.",
            zh: "我在找一件小码的亚麻衬衫。",
            correct: true,
            feedback: "直接说明商品与尺码，是购物时最清楚的表达。"
          },
          {
            text: "I'm finding a small linen.",
            zh: "我正在找到一个小亚麻。",
            correct: false,
            feedback: "寻找商品用 look for，而不是进行时的 find。"
          },
          {
            text: "The shirt is helping me.",
            zh: "衬衫正在帮我。",
            correct: false,
            feedback: "答非所问。店员是在问你需要什么帮助。"
          }
        ]
      },
      {
        speaker: "noah",
        prompt: "Would you like to try it on?",
        zh: "您想试穿吗？",
        options: [
          {
            text: "Yes, please. Is it true to size?",
            zh: "好的。它的尺码标准吗？",
            correct: true,
            feedback: "自然接受邀请，并追问尺码信息。try on 是试穿。"
          },
          {
            text: "Yes, I'd like to try on.",
            zh: "好的，我想试穿。",
            correct: false,
            feedback: "try on 后面通常需要宾语，例如 try it on。"
          },
          {
            text: "No, the room is true.",
            zh: "不，房间是真的。",
            correct: false,
            feedback: "true to size 是固定搭配，不能用来说房间。"
          }
        ]
      },
      {
        speaker: "noah",
        prompt: "How does it fit?",
        zh: "穿起来怎么样？",
        options: [
          {
            text: "It fits nicely, but the sleeves are a little long.",
            zh: "挺合身，就是袖子有点长。",
            correct: true,
            feedback: "先肯定整体，再说明小问题，非常实用的试衣反馈。"
          },
          {
            text: "It fits me nicely, but I am a little long.",
            zh: "它很适合我，但我有点长。",
            correct: false,
            feedback: "长长的应该是袖子，而不是你本人。"
          },
          {
            text: "Yes, I take a small.",
            zh: "是的，我穿小码。",
            correct: false,
            feedback: "对方问的是试穿感受，不是在确认尺码。"
          }
        ]
      }
    ]
  }
};

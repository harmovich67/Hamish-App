// JSON Schemas بتاعة Gemini (منقولة من src/AI/Schemas.php)
export const SCHEMAS = {
 "dailyPage": {
  "type": "object",
  "properties": {
   "greeting": {
    "type": "string",
    "description": "جملة واحدة شخصية"
   },
   "concept": {
    "type": "object",
    "properties": {
     "title": {
      "type": "string"
     },
     "explain_md": {
      "type": "string",
      "description": "≤ 5 سطور"
     },
     "highlight": {
      "type": "string",
      "description": "جملة قصيرة من الشرح بالحرف"
     },
     "code": {
      "type": "string"
     },
     "lang": {
      "type": "string",
      "description": "php, javascript, python ..."
     },
     "margin_note": {
      "type": "string",
      "description": "≤ 10 كلمات"
     }
    },
    "required": [
     "title",
     "explain_md",
     "highlight",
     "code",
     "lang",
     "margin_note"
    ]
   },
   "challenge": {
    "type": "object",
    "properties": {
     "title": {
      "type": "string"
     },
     "prompt_md": {
      "type": "string"
     },
     "difficulty": {
      "type": "integer",
      "minimum": 1,
      "maximum": 5
     },
     "minutes": {
      "type": "integer",
      "minimum": 3,
      "maximum": 30
     },
     "hint": {
      "type": "string"
     }
    },
    "required": [
     "title",
     "prompt_md",
     "difficulty",
     "minutes",
     "hint"
    ]
   },
   "news_picks": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "feed_item_id": {
       "type": "integer"
      },
      "why_for_you": {
       "type": "string"
      }
     },
     "required": [
      "feed_item_id",
      "why_for_you"
     ]
    },
    "maxItems": 3
   },
   "fresh": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "title": {
       "type": "string"
      },
      "summary": {
       "type": "string"
      }
     },
     "required": [
      "title",
      "summary"
     ]
    },
    "maxItems": 3
   },
   "quote": {
    "type": "object",
    "properties": {
     "text": {
      "type": "string"
     },
     "by": {
      "type": "string"
     }
    },
    "required": [
     "text",
     "by"
    ]
   },
   "review_nudge": {
    "type": "string"
   }
  },
  "required": [
   "greeting",
   "concept",
   "challenge",
   "news_picks",
   "fresh",
   "quote",
   "review_nudge"
  ]
 },
 "notebookOutline": {
  "type": "object",
  "properties": {
   "title": {
    "type": "string"
   },
   "description": {
    "type": "string"
   },
   "cover": {
    "type": "string",
    "enum": [
     "cover-1",
     "cover-2",
     "cover-3",
     "cover-4"
    ]
   },
   "chapters": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "title": {
       "type": "string"
      },
      "lessons": {
       "type": "array",
       "items": {
        "type": "object",
        "properties": {
         "title": {
          "type": "string"
         }
        },
        "required": [
         "title"
        ]
       },
       "maxItems": 6
      }
     },
     "required": [
      "title",
      "lessons"
     ]
    },
    "maxItems": 7
   }
  },
  "required": [
   "title",
   "description",
   "cover",
   "chapters"
  ]
 },
 "lesson": {
  "type": "object",
  "properties": {
   "body_md": {
    "type": "string",
    "description": "Markdown"
   },
   "watch_out": {
    "type": "string"
   },
   "margin_summary": {
    "type": "string"
   },
   "quiz": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "q": {
       "type": "string"
      },
      "options": {
       "type": "array",
       "items": {
        "type": "string"
       },
       "maxItems": 4
      },
      "answer_index": {
       "type": "integer",
       "minimum": 0,
       "maximum": 3
      },
      "why": {
       "type": "string"
      }
     },
     "required": [
      "q",
      "options",
      "answer_index",
      "why"
     ]
    },
    "maxItems": 4
   },
   "cards": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "front": {
       "type": "string"
      },
      "back": {
       "type": "string"
      }
     },
     "required": [
      "front",
      "back"
     ]
    },
    "maxItems": 4
   }
  },
  "required": [
   "body_md",
   "watch_out",
   "margin_summary",
   "quiz",
   "cards"
  ]
 },
 "codeReview": {
  "type": "object",
  "properties": {
   "score": {
    "type": "integer",
    "minimum": 0,
    "maximum": 10
   },
   "summary": {
    "type": "string"
   },
   "verdict": {
    "type": "string"
   },
   "notes": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "line_start": {
       "type": "integer"
      },
      "line_end": {
       "type": "integer"
      },
      "kind": {
       "type": "string",
       "enum": [
        "bug",
        "perf",
        "style",
        "security",
        "praise"
       ]
      },
      "note": {
       "type": "string"
      },
      "detail": {
       "type": "string"
      },
      "fix": {
       "type": "string"
      },
      "annotation": {
       "type": "string",
       "enum": [
        "circle",
        "underline",
        "box",
        "bracket",
        "strike-through"
       ]
      }
     },
     "required": [
      "line_start",
      "line_end",
      "kind",
      "note",
      "annotation"
     ]
    },
    "maxItems": 12
   }
  },
  "required": [
   "score",
   "summary",
   "verdict",
   "notes"
  ]
 },
 "challengeFeedback": {
  "type": "object",
  "properties": {
   "correct": {
    "type": "boolean"
   },
   "score": {
    "type": "integer",
    "minimum": 0,
    "maximum": 10
   },
   "notes": {
    "type": "array",
    "items": {
     "type": "string"
    },
    "maxItems": 4
   },
   "better": {
    "type": "string"
   },
   "cheer": {
    "type": "string"
   },
   "card": {
    "type": "object",
    "properties": {
     "front": {
      "type": "string"
     },
     "back": {
      "type": "string"
     }
    },
    "required": [
     "front",
     "back"
    ]
   }
  },
  "required": [
   "correct",
   "score",
   "notes",
   "better",
   "cheer",
   "card"
  ]
 },
 "feedDigest": {
  "type": "object",
  "properties": {
   "items": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "id": {
       "type": "integer"
      },
      "summary_ar": {
       "type": "string"
      },
      "why": {
       "type": "string"
      },
      "category": {
       "type": "string",
       "enum": [
        "news",
        "release",
        "article",
        "tool",
        "security",
        "ai"
       ]
      },
      "tags": {
       "type": "array",
       "items": {
        "type": "string"
       },
       "maxItems": 4
      },
      "importance": {
       "type": "integer",
       "minimum": 1,
       "maximum": 5
      }
     },
     "required": [
      "id",
      "summary_ar",
      "why",
      "category",
      "tags",
      "importance"
     ]
    },
    "maxItems": 30
   }
  },
  "required": [
   "items"
  ]
 },
 "weeklyDigest": {
  "type": "object",
  "properties": {
   "headline": {
    "type": "string"
   },
   "top": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "title": {
       "type": "string"
      },
      "explain": {
       "type": "string"
      },
      "action": {
       "type": "string"
      }
     },
     "required": [
      "title",
      "explain",
      "action"
     ]
    },
    "maxItems": 5
   },
   "try_this": {
    "type": "string"
   },
   "closing": {
    "type": "string"
   }
  },
  "required": [
   "headline",
   "top",
   "try_this",
   "closing"
  ]
 },
 "journalReflection": {
  "type": "object",
  "properties": {
   "pattern": {
    "type": "string"
   },
   "advice": {
    "type": "string"
   },
   "cheer": {
    "type": "string"
   },
   "memory": {
    "type": "array",
    "items": {
     "type": "string"
    },
    "maxItems": 3
   }
  },
  "required": [
   "pattern",
   "advice",
   "cheer",
   "memory"
  ]
 },
 "memory": {
  "type": "object",
  "properties": {
   "notes": {
    "type": "array",
    "items": {
     "type": "string"
    },
    "maxItems": 3
   }
  },
  "required": [
   "notes"
  ]
 },
 "plan30": {
  "type": "object",
  "properties": {
   "weeks": {
    "type": "array",
    "items": {
     "type": "object",
     "properties": {
      "theme": {
       "type": "string"
      },
      "days": {
       "type": "array",
       "items": {
        "type": "object",
        "properties": {
         "day": {
          "type": "integer",
          "minimum": 1,
          "maximum": 30
         },
         "task": {
          "type": "string"
         },
         "minutes": {
          "type": "integer",
          "minimum": 5,
          "maximum": 180
         }
        },
        "required": [
         "day",
         "task",
         "minutes"
        ]
       },
       "maxItems": 7
      },
      "milestone": {
       "type": "string"
      }
     },
     "required": [
      "theme",
      "days",
      "milestone"
     ]
    },
    "maxItems": 4
   },
   "suggested_notebooks": {
    "type": "array",
    "items": {
     "type": "string"
    },
    "maxItems": 4
   }
  },
  "required": [
   "weeks",
   "suggested_notebooks"
  ]
 }
};

// ---- إضافات النسخة الجديدة من الموقع: إنترفيو، مسودّة الرسم، صيد الأخطاء، كارت ذكي ----
const sStr = (description) => ({ type: 'string', ...(description ? { description } : {}) });
const sInt = (minimum, maximum) => ({ type: 'integer', minimum, maximum });
const sObj = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required });
const sArr = (items, maxItems) => ({ type: 'array', items, ...(maxItems ? { maxItems } : {}) });
const sCard = sObj({ front: sStr(), back: sStr() });

SCHEMAS.interviewBatch = sObj({
  items: sArr(sObj({
    feed_item_id: { type: 'integer' },
    topic: sStr(),
    level: sInt(1, 3),
    q_ar: sStr(),
    q_en: sStr(),
    a_ar: sStr(),
    a_en: sStr(),
    tags: sArr(sStr(), 4),
    source_url: sStr(),
  }, ['topic', 'level', 'q_ar', 'q_en', 'a_ar', 'a_en']), 8),
});

SCHEMAS.scratchVision = sObj({
  reads_as: sStr('وصف سريع في سطر واحد للي مرسوم أو مكتوب في المسودّة'),
  verdict: sStr('كلمة قصيرة بخط الإيد: "فكرة جامدة!" / "ناقصها حتة" / "محتاج توضّح"'),
  score: sInt(1, 10),
  good: sArr(sStr('نقطة صح في الرسمة أو التفكير ≤ 16 كلمة'), 4),
  margin_notes: sArr(sObj({
    tag: { type: 'string', enum: ['bug', 'missing', 'tip', 'question'] },
    note: sStr('ملاحظة واضحة بالقلم الأحمر ≤ 20 كلمة'),
    fix: sStr('تعديل أو إضافة مقترحة في سطر واحد (اختياري)'),
  }, ['tag', 'note']), 6),
  next_step: sStr('خطوة عملية واحدة يرسمها أو يجربها دلوقتي ≤ 25 كلمة'),
  card: sCard,
});

SCHEMAS.bugHunt = sObj({
  title: sStr('عنوان قصير للتحدي بالعربي ≤ 8 كلمات'),
  lang: sStr('لغة الكود'),
  code: sStr('كود واقعي نظيف من 12 لـ 25 سطر فيه 2 أو 3 أخطاء محددة السطر'),
  bugs: sArr(sObj({
    line: sInt(1, 35),
    kind: { type: 'string', enum: ['bug', 'security', 'perf'] },
    title: sStr('وصف مختصر للغلط ≤ 12 كلمة'),
    why: sStr('ليه السطر ده غلط وإزاي يتصلح ≤ 30 كلمة'),
    fix: sStr('السطر بعد التصليح'),
  }), 4),
});

SCHEMAS.snapAsk = sObj({
  kind: sStr('نوع اللي في الصورة بكلمتين: نص مكتوب / كود / شاشة خطأ / رسم / سؤال / ورقة بخط إيد / غير ذلك'),
  extracted_text: sStr('كل النص أو الكود المقروء من الصورة بالحرف (≤ 3000 حرف) — فاضي لو مفيش نص'),
  answer_md: sStr('الرد بالعربي المصري بـ markdown (كود جوه ``` )'),
  references: sArr(sObj({
    title: sStr('اسم الصفحة المرجعية'),
    url: sStr('رابط رسمي حقيقي (docs / MDN / php.net / github ...)'),
    why: sStr('ليه هتفيده ≤ 10 كلمات'),
  }, ['title', 'url']), 4),
  youtube: sArr(sObj({
    title: sStr('وصف الفيديو اللي يستاهل يدوّر عليه ≤ 10 كلمات'),
    query: sStr('عبارة بحث يوتيوب دقيقة (عربي أو إنجليزي)'),
  }), 3),
  video_topic: sStr('موضوع الشرح بالفيديو في عبارة قصيرة'),
}, ['answer_md']);

SCHEMAS.cardDraft = sCard;

// Lesson screen content for the two standard lessons, including the answer keys.
//
// This file is server-side only. The client copy in src/data/localCourseContent.ts
// carries the same screens without correctOptionIds or acceptedAnswers, because the
// browser must never hold an answer key: grading happens in
// POST /api/lessons/:courseSlug/:lessonSlug/answer against what is stored here and in
// the courses collection.
//
// Until these lessons are written into MongoDB, the grading route answers
// lesson_not_found and the lesson page says the answer could not be checked. That is
// the honest state: no client-side grading is used as a fallback.

export const lessonScreens = [
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "input-process-output-store",
    "title": "Input, process, output, store",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Name the four jobs every computer does, and point to each one inside an app you already use.",
      "tryIt": "Open the calculator app on your computer or phone.\n\nType 12 x 3, press equals, then press the memory key if it has one (M+ or MS). If it has no memory key, note the result and close the app.\n\nNow write four short lines, one for each of these words: input, process, output, store. Put the exact thing in the calculator that fits each word. Guess where you are unsure, and add one line answering this: after you closed the app, where did the number go?\n\nDo not read further until you have four lines written down.",
      "explanation": "Every computer runs the same loop: it takes **input**, **processes** it with instructions, produces **output**, and **stores** what it needs later.\n\nIn the calculator the keys are input, the chip's addition is process, the number on screen is output, and the memory key is store. The screen only shows output; the work happened in the processor between your key press and the number appearing, which is why a program can be slow while the screen looks idle.\n\nA login form has the same four jobs: the typed username is input, the comparison against stored records is process, the session you get is output, and the account database is store. A file server adds nothing new: a request is input, a lookup and permission check is process, the file is output, the disk is store.\n\nSecurity adds a fifth question at every step: who decided this input was allowed to reach this process? Most incidents are a missing check at that point, not a broken lock. The attacker rarely breaks the lock. They find the door nobody fitted one to.",
      "questions": [
        {
          "id": "ipo-1",
          "prompt": "You press equals and the answer appears on the screen. Which of the four jobs is the answer appearing?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "Input"
            },
            {
              "id": "b",
              "text": "Process"
            },
            {
              "id": "c",
              "text": "Output"
            },
            {
              "id": "d",
              "text": "Store"
            }
          ],
          "correctOptionIds": [
            "c"
          ],
          "explanation": "The screen is where the result leaves the computer, so it is output. The addition happened in the processor before the number was drawn.",
          "label": "checked_by_site"
        },
        {
          "id": "ipo-2",
          "prompt": "A website still shows your shopping cart after you close the tab. Which job kept it? Type one word.",
          "type": "short_answer",
          "acceptedAnswers": [
            "store",
            "storage",
            "storing",
            "stored"
          ],
          "explanation": "Something on the server wrote the cart down and read it back later. That is the store job; without it the cart would vanish with the tab.",
          "label": "checked_by_site"
        },
        {
          "id": "ipo-3",
          "prompt": "Which question does security work add to the four jobs?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "How fast was the input processed?"
            },
            {
              "id": "b",
              "text": "Who decided this input was allowed to reach this process?"
            },
            {
              "id": "c",
              "text": "How much disk space does the store use?"
            },
            {
              "id": "d",
              "text": "Which language was the program written in?"
            }
          ],
          "correctOptionIds": [
            "b"
          ],
          "explanation": "Speed, disk space and language are engineering choices. Whether an input was allowed to reach the process is the security question, and it is where incidents usually start.",
          "label": "checked_by_site"
        }
      ],
      "independentTask": "Pick one app you used today that is not the calculator: a chat app, a bank app, a game, anything.\n\nWrite five lines. The first four name the exact thing in that app that plays each job: input, process, output, store. The fifth line names one place where that app should check its input before acting on it, and says what would go wrong if the check were missing.\n\nOne sentence per line. No definitions copied from this lesson.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Five lines. Each of the first four names a concrete thing in the chosen app, not a definition. The fifth names a specific check and a specific consequence. A line that could be pasted into any lesson does not count.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Treating the screen as the process.",
          "why": "The screen shows the result, not the work. People then blame the screen when a program is slow, and miss that the waiting happens in the processor or on the network.",
          "consequence": "Time is spent closing and reopening an app that was working correctly all along.",
          "avoid": "Ask where the work happens, then look at that part: a progress bar, a log line, or the processor use in the task manager."
        },
        {
          "mistake": "Listing input, process and output and stopping there.",
          "why": "Store is the quiet one. It has no visible moment, so it is easy to leave out.",
          "consequence": "You cannot explain why a cart survives a closed tab, or why unsaved work disappears after a restart.",
          "avoid": "Say the fourth word out loud every time you describe a system, and name what holds the data when nothing is on screen."
        },
        {
          "mistake": "Assuming the login screen is the security check.",
          "why": "Login proves who you are. The checks that fail in real incidents are the ones on each input afterwards.",
          "consequence": "A system can have working logins and still let one account read another account's data.",
          "avoid": "For each input, ask which check sits in front of it, not just who signed in."
        }
      ],
      "nextStep": "Next lesson: Bits, bytes and why size matters. You will read a file size and decide whether it is plausible for what the file claims to be.\n\nBefore you move on, finish the five lines from the independent task and submit them."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "bits-bytes-and-why-size-matters",
    "title": "Bits, bytes and why size matters",
    "contentVersion": "2.1",
    "screens": {
      "objective": "Read a file size and say whether it is plausible for what the file claims to be.",
      "tryIt": "Open your file manager and sort a folder by size.\n\nFind the largest file and the smallest file you can see, and write down both sizes exactly as the file manager shows them.\n\nThen answer two questions in writing: how many bytes are in one kilobyte as your computer counts it, and how many as the company that sold you the drive counts it? Guess if you are not sure. You will check both answers on the next screen.",
      "explanation": "A bit is one yes or no. Eight bits make a byte, and a byte can hold 256 different values, which is why text, images and programs are all just patterns of bytes.\n\nSizes step up by roughly a thousand, and the word roughly is the problem. A drive maker counts 1000 bytes to a kilobyte; operating systems traditionally count 1024. That is why a drive sold as 1 TB shows about 931 GB, and nobody is cheating you: two definitions are in use.\n\nSize is how you notice something is wrong. A 4 KB file named holiday-photo.jpg is not a photo. A 900 MB invoice attachment is not an invoice. A log file that grew a gigabyte overnight is a signal.\n\nThe first bytes of a file, its magic bytes, say what the file really is regardless of its name, and the extension is only a label that tells the system which program to open it with. Renaming a picture to .txt does not make it text.",
      "questions": [
        {
          "id": "bits-1",
          "prompt": "How many different values can one byte hold? Type the number.",
          "type": "short_answer",
          "acceptedAnswers": [
            "256",
            "2^8",
            "2 to the power of 8",
            "two hundred and fifty six"
          ],
          "explanation": "Eight bits, each with two states, gives 2^8 = 256 combinations.",
          "label": "checked_by_site"
        },
        {
          "id": "bits-2",
          "prompt": "A drive is sold as 1 TB but your file manager shows about 931 GB. What is the reason?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The drive is faulty."
            },
            {
              "id": "b",
              "text": "The seller counted 1000 bytes to a kilobyte and the operating system counts 1024."
            },
            {
              "id": "c",
              "text": "The operating system reserves 7% for updates."
            },
            {
              "id": "d",
              "text": "The drive is not formatted yet."
            }
          ],
          "correctOptionIds": [
            "b"
          ],
          "explanation": "Both numbers are right in their own definition. 1 TB as 1000^4 bytes, shown in 1024-based units, comes to about 931 GB.",
          "label": "checked_by_site"
        },
        {
          "id": "bits-3",
          "prompt": "A 4 KB file is named holiday-photo.jpg. What is the reasonable first conclusion?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "It is a very well compressed photo and nothing to check."
            },
            {
              "id": "b",
              "text": "The name and the size disagree, so the file is worth checking before you open it."
            },
            {
              "id": "c",
              "text": "4 KB is the smallest possible JPEG."
            },
            {
              "id": "d",
              "text": "The file must be encrypted."
            }
          ],
          "correctOptionIds": [
            "b"
          ],
          "explanation": "A real photo of any normal size is far larger. A 4 KB file with an image extension is the shape of a fake attachment or a placeholder, so it earns a look at its first bytes before it is opened.",
          "label": "checked_by_site"
        }
      ],
      "independentTask": "Produce one file whose size and name disagree, and describe it.\n\nIf you already have such a file, use it. If not, make one: copy any small text file and rename the copy so it ends in .jpg.\n\nWrite four lines: the full path, the size in bytes, what a hex view of the first bytes shows if you can open one (or say plainly that you could not), and one sentence on what the size told you before you opened it.",
      "evidence": {
        "required": true,
        "kind": "computed_value",
        "rubric": "Make a text file that contains exactly this text and nothing else: zerodayguardian - then read its size in bytes and submit the number. On Windows, right-click in a folder, New, Text Document, type the text, save, then right-click the file, Properties, and read Size. The server recomputes the size from the text itself, so it checks the number rather than taking your word for it. If your editor adds a line break at the end, that is allowed.",
        "label": "checked_by_site",
        "check": {
          "operation": "byte_length",
          "input": "zerodayguardian",
          "acceptTrailingNewline": true,
          "normalise": "trim"
        }
      },
      "mistakes": [
        {
          "mistake": "Reading a 1 TB drive as a 1000 GB drive and calling the difference a loss.",
          "why": "The two numbers use different units. One counts 1000 bytes to a kilobyte, the other 1024.",
          "consequence": "Time is wasted on support calls, returns and reviews over a drive that is working exactly as advertised.",
          "avoid": "Convert both numbers to bytes before comparing them, and expect about 7% between the two readings."
        },
        {
          "mistake": "Trusting the extension to tell you what a file is.",
          "why": "The extension only tells the system which program to open the file with. The first bytes are what the file actually is.",
          "consequence": "A program renamed to .txt gets opened in a text editor, or worse, a file renamed to .jpg gets trusted and opened.",
          "avoid": "Check the first bytes of anything unexpected, and treat a name that disagrees with its size as a reason to look closer."
        },
        {
          "mistake": "Judging a file by its size alone.",
          "why": "Compression and encryption both shrink or disguise what is inside, so a small file can still be dangerous and a large one can be ordinary.",
          "consequence": "A harmless archive gets deleted while a 4 KB script that runs on open is waved through.",
          "avoid": "Use size as a signal, not a verdict: pair it with the file's first bytes and where it came from."
        }
      ],
      "nextStep": "Next lesson: Files, folders and paths. You will read a path out loud and know where it points before you act on it.\n\nBefore you move on, finish the four lines from the independent task and submit them."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "text-is-a-mapping-hex-and-base64",
    "title": "Text is a mapping: hex and base64",
    "contentVersion": "1.0",
    "screens": {
      "objective": "Read the same bytes three ways - as text, as hex, as base64 - and convert between them without a website.",
      "tryIt": "Open a terminal.\n\nOn Windows PowerShell:\n[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('hello'))\n\nOn Linux or macOS:\nprintf hello | base64\nprintf hello | xxd\n\nWrite down both outputs. Then answer in one line, in your own words: if base64 does not make anything secret, what is it for?",
      "explanation": "Text is a mapping from numbers to characters. The word hello is five bytes: 104 101 108 108 111. The same five bytes in hex are 68 65 6c 6c 6f, and that is all a hex view is - the same bytes, each written as two digits.\n\nBase64 takes three bytes at a time and writes them as four characters from a 64-character alphabet. Three bytes become four characters, so the output is about a third larger than the input. When the length does not divide by three, the encoder pads the end with = signs: hello is five bytes, so its base64 ends in one =.\n\nIt exists because some channels carry text and mangle raw bytes: email headers, JSON fields, URLs. Base64 turns bytes into safe text so they survive the trip. It is not encryption and there is no key. Anyone can decode it in one step, which is why a password \"hidden\" with base64 is a password published.",
      "questions": [
        {
          "id": "enc-1",
          "prompt": "You find a value in a config file that looks like cGFzc3dvcmQ=. What have you found?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "An encrypted password"
            },
            {
              "id": "b",
              "text": "A base64 value that anyone can decode"
            },
            {
              "id": "c",
              "text": "A hashed password"
            },
            {
              "id": "d",
              "text": "A random token"
            }
          ],
          "correctOptionIds": [
            "b"
          ],
          "explanation": "It decodes to the word password. There is no key involved, so it protects nothing.",
          "label": "checked_by_site"
        },
        {
          "id": "enc-2",
          "prompt": "Base64 turns three bytes into how many characters?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "2"
            },
            {
              "id": "b",
              "text": "3"
            },
            {
              "id": "c",
              "text": "4"
            },
            {
              "id": "d",
              "text": "6"
            }
          ],
          "correctOptionIds": [
            "c"
          ],
          "explanation": "Three bytes, four characters. That is why the output is about a third longer.",
          "label": "checked_by_site"
        },
        {
          "id": "enc-3",
          "prompt": "A base64 value ends with one = sign. What is that sign doing there?",
          "type": "short_answer",
          "acceptedAnswers": [
            "padding",
            "padding character",
            "it is padding",
            "pads the output",
            "the input length is not a multiple of three",
            "the input was not a multiple of three"
          ],
          "explanation": "= pads the output so its length stays a multiple of four when the input did not divide evenly by three.",
          "label": "checked_by_site"
        },
        {
          "id": "enc-4",
          "prompt": "In your own words: why is base64 not encryption? A complete answer says what anyone can do with a base64 value without any key, and what that means for anything hidden with it.",
          "type": "long_answer",
          "grading": {
            "method": "required_points"
          },
          "requiredPoints": [
            {
              "id": "reversible",
              "text": "reversed without a key",
              "anyOf": [
                "without a key",
                "no key",
                "anyone can decode",
                "anyone can reverse",
                "reversible"
              ]
            },
            {
              "id": "hides-nothing",
              "text": "hides nothing",
              "anyOf": [
                "hides nothing",
                "hide anything",
                "not hidden",
                "protects nothing",
                "anyone can read it",
                "anyone who sees it can read",
                "not secret",
                "no protection"
              ]
            }
          ],
          "minPointsToPass": 2,
          "explanation": "Base64 is a mapping, not a lock. Anyone holding the value can turn it back into the original text in one step, because no key is involved. That means it hides nothing from anyone who sees it: it exists to carry bytes through channels that expect text, and a password stored that way is a password published.",
          "label": "checked_by_site"
        }
      ],
      "independentTask": "Encode the exact text zeroday in base64, with no line break at the end, and submit the result.\n\nWindows PowerShell:\n[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('zeroday'))\n\nLinux or macOS:\nprintf zeroday | base64\n\nSubmit the exact output your terminal printed.",
      "evidence": {
        "required": true,
        "kind": "computed_value",
        "rubric": "The value your terminal printed, exactly, with no spaces around it. The server recomputes the base64 of the same text, so it checks the result rather than taking your word for it.",
        "label": "checked_by_site",
        "check": {
          "operation": "base64",
          "input": "zeroday",
          "normalise": "trim"
        }
      },
      "mistakes": [
        {
          "mistake": "Calling base64 encryption.",
          "why": "There is no key. Anyone who sees the value can decode it in one step, which is why a password hidden with base64 is a password published.",
          "consequence": "Credentials get stored or sent in a form that looks protected and is not.",
          "avoid": "Ask whether a key is needed to reverse it. If no key is needed, it is an encoding, not encryption."
        },
        {
          "mistake": "Stripping the = signs because they look like noise.",
          "why": "They are padding that keeps the output a multiple of four characters, and decoders expect them.",
          "consequence": "A value copied without its padding fails to decode and looks corrupted.",
          "avoid": "Copy base64 values whole, including the trailing = characters."
        },
        {
          "mistake": "Reading a hex value as if it were decimal.",
          "why": "68 in hex is 104 in decimal. Same byte, two notations.",
          "consequence": "A size or an offset read in the wrong notation gives the wrong length and the wrong position.",
          "avoid": "Check the notation before doing arithmetic, and remember one byte is always two hex digits."
        }
      ],
      "nextStep": "Next: module 2 starts with what an operating system is responsible for, and why the split between kernel and user space makes a computer safer.\n\nBefore you move on, submit the base64 value from the independent task."
    }
  },
];

export const lessonScreensBySlug = Object.fromEntries(
  lessonScreens.map((entry) => [entry.lessonSlug, entry])
);

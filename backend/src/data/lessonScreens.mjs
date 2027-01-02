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
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "files-folders-and-paths",
    "title": "Files, folders and paths",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Read a path out loud and know where it points before you act on it.",
      "tryIt": "Open a terminal.\n\nWindows PowerShell:\npwd\ncd ..\npwd\n\nLinux or macOS:\npwd\ncd ..\npwd\n\nWatch the path change without you naming a destination. Then write three lines: the path you started in, the path after cd .., and the last folder of each. Do not read further until the three lines are written.",
      "explanation": "A path is an address. `C:\\Users\\Asha\\Documents\\notes.txt` on Windows and `/home/asha/notes.txt` on Linux name the same idea: folders separated by a slash, ending in a file name. The last part is the name you use.\n\nAn absolute path starts at the root and always points to the same place. A relative path starts wherever you are now, which is why the same short name can mean two different files in two different folders. `..` means one folder up, `.` means here, and `~` means your home folder on Linux and macOS.\n\nThis is a safety lesson. Almost every story about deleting the wrong thing starts with a path nobody read. Before you run a command that changes files, say the path out loud and check the last two folders.\n\nTwo things mislead beginners. An extension is a label the system uses to choose a program, not proof of what is inside: renaming a picture to .txt does not make it text. And a shortcut is not the file. It points at one, so deleting the shortcut leaves the target untouched.",
      "questions": [
        {
          "id": "path-1",
          "prompt": "You are in /home/asha/projects. You run: cd ../notes. Where are you now?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "/home/asha/notes"
            },
            {
              "id": "b",
              "text": "/home/asha/projects/notes"
            },
            {
              "id": "c",
              "text": "/home/notes"
            },
            {
              "id": "d",
              "text": "/notes"
            }
          ],
          "explanation": ".. moves up one folder, from projects to asha, and notes is entered from there.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "path-2",
          "prompt": "A file called invoice.pdf begins with the two bytes 4D 5A. What is it?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "A Windows program with a misleading name"
            },
            {
              "id": "b",
              "text": "A PDF document"
            },
            {
              "id": "c",
              "text": "A shortcut to a PDF"
            },
            {
              "id": "d",
              "text": "A damaged PDF"
            }
          ],
          "explanation": "4D 5A spells MZ, the first bytes of a Windows executable. The name says PDF; the bytes say program.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "path-3",
          "prompt": "Type the two characters that mean one folder up.",
          "type": "short_answer",
          "explanation": "Two dots, no space. One dot means the folder you are in.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            ".."
          ]
        },
        {
          "id": "path-4",
          "prompt": "In your own words: why is reading a path before you act a safety habit rather than tidiness? A complete answer says what a relative path depends on, and what a file's name does not prove.",
          "type": "long_answer",
          "explanation": "A relative path is resolved against the folder you are standing in, so the same short path can mean two different files. A name and its extension only decide which program opens the file; they prove nothing about what is inside.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "where-you-are",
              "text": "a relative path depends on the folder you are in",
              "anyOf": [
                "depends on the folder you are in",
                "depends where you are",
                "starts from where you are",
                "relative to your current folder",
                "resolved against the current folder",
                "from the folder you are standing in"
              ]
            },
            {
              "id": "name-proves-nothing",
              "text": "a name or extension does not prove what the file is",
              "anyOf": [
                "the extension does not prove",
                "a name does not prove",
                "the name does not tell you what it is",
                "renaming does not change what it is",
                "the extension is only a label",
                "a name is only a label"
              ]
            }
          ]
        }
      ],
      "independentTask": "Make a folder called zdg-paths on your desktop, and inside it one file called notes.txt whose exact content is:\n\nmy first safe path\n\nWrite it with a command so the bytes are exact.\n\nWindows PowerShell:\n[IO.File]::WriteAllText(\"$HOME\\Desktop\\zdg-paths\\notes.txt\",\"my first safe path\")\n\nLinux or macOS:\nmkdir -p ~/Desktop/zdg-paths && printf 'my first safe path' > ~/Desktop/zdg-paths/notes.txt\n\nThen move into that folder and print the hash of the file.\n\nWindows:\nGet-FileHash notes.txt -Algorithm SHA256\n\nLinux or macOS:\nsha256sum notes.txt\n\nSubmit the hash your terminal printed.",
      "evidence": {
        "required": true,
        "kind": "computed_value",
        "rubric": "The hash your terminal printed for notes.txt, copied whole. The server recomputes the SHA-256 of the same text, so a match proves the file exists with exactly that content. The path itself is not machine-checked; the hash is.",
        "label": "checked_by_site",
        "check": {
          "operation": "sha256",
          "input": "my first safe path",
          "normalise": "lower_trim",
          "acceptTrailingNewline": true
        }
      },
      "mistakes": [
        {
          "mistake": "Deleting from the wrong folder because a relative path was read as an absolute one.",
          "why": "A relative path is resolved against where you are standing, not against the folder you were thinking about.",
          "consequence": "The wrong folder is emptied, and the file you meant to remove is still there.",
          "avoid": "Run pwd first, then read the last two folders of the path out loud before pressing enter."
        },
        {
          "mistake": "Trusting the extension to say what a file is.",
          "why": "The extension only tells the system which program to open the file with.",
          "consequence": "A program renamed to .txt gets opened in a text editor, and a picture renamed to .exe gets trusted.",
          "avoid": "Look at the first bytes of anything unexpected, and treat a name that disagrees with the size as a reason to look closer."
        },
        {
          "mistake": "Treating a shortcut as the file.",
          "why": "A shortcut is a pointer; the real file sits somewhere else.",
          "consequence": "Deleting the shortcut leaves the file, and copying the shortcut to another machine copies a broken pointer.",
          "avoid": "Check where a shortcut points before you move, copy or delete it."
        }
      ],
      "nextStep": "Next lesson: Text is a mapping: hex and base64. You will read the same bytes three ways, and stop calling an encoding encryption.\n\nBefore you move on, submit the SHA-256 of the file from the independent task."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "what-an-operating-system-is-responsible-for",
    "title": "What an operating system is responsible for",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Name the three jobs the operating system does for every program, and say why the kernel and user space split makes a machine safer.",
      "tryIt": "Open your task manager.\n\nWindows: Ctrl+Shift+Esc\nmacOS: Activity Monitor\nLinux: System Monitor\n\nCount the processes running, then find one process you do not recognise. Write two lines: the count, and the name of the one you did not recognise. Do not close anything yet.",
      "explanation": "An operating system does three jobs that every program depends on. It shares the processor between programs so one cannot freeze the rest. It gives each program its own memory and keeps programs out of each other's. And it decides who may open which file, use which device, and change which setting.\n\nIt does this in two layers. The kernel runs with full access to the hardware: it schedules the processor, manages memory, and talks to disks and network cards. Ordinary programs run in user space, with no direct access to hardware. To do anything privileged they must ask the kernel through a system call, and the kernel can refuse.\n\nThat boundary is the safety. A browser showing a malicious page is still a user-space program: it can crash, but it cannot reformat the disk unless you hand it permission. The prompt asking for an administrator password is that boundary becoming visible.\n\nTwo words follow. A driver is privileged code that runs with the kernel, so a bad one can do anything the kernel can. And running as administrator means you removed the boundary for that program.",
      "questions": [
        {
          "id": "os-1",
          "prompt": "A program tries to write to a file that belongs to another user. What decides whether the write happens?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The kernel, which checks the request and can refuse it"
            },
            {
              "id": "b",
              "text": "The program, which checks itself"
            },
            {
              "id": "c",
              "text": "The file, which locks itself"
            },
            {
              "id": "d",
              "text": "The disk, which refuses writes by size"
            }
          ],
          "explanation": "Every privileged request goes through the kernel, which holds the permission rules.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "os-2",
          "prompt": "Which of these runs with direct access to the hardware?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The kernel"
            },
            {
              "id": "b",
              "text": "A browser tab"
            },
            {
              "id": "c",
              "text": "A spreadsheet"
            },
            {
              "id": "d",
              "text": "A text editor"
            }
          ],
          "explanation": "The others are user-space programs. They reach hardware only by asking the kernel.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "os-3",
          "prompt": "Type one word for the layer that runs with full access to the hardware.",
          "type": "short_answer",
          "explanation": "The kernel is the privileged layer; everything else runs in user space.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "kernel"
          ]
        },
        {
          "id": "os-4",
          "prompt": "In your own words: why does the split between kernel space and user space make a computer safer? A complete answer says what a user-space program cannot do directly, and what has to happen before it can do anything privileged.",
          "type": "long_answer",
          "explanation": "A user-space program has no direct access to hardware or to another program's memory. To do anything privileged it must ask the kernel through a system call, and the kernel can refuse, so a bug or a bad intention is contained.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "no-direct-access",
              "text": "no direct access to hardware or other programs memory",
              "anyOf": [
                "cannot touch the hardware directly",
                "cannot access hardware directly",
                "no direct access to the hardware",
                "no direct access to hardware",
                "cannot reach hardware directly",
                "cannot access memory it was not given",
                "cannot touch other programs memory"
              ]
            },
            {
              "id": "must-ask-kernel",
              "text": "it must ask the kernel, which can refuse",
              "anyOf": [
                "has to ask the kernel",
                "asks the kernel",
                "ask the kernel",
                "through a system call",
                "system call",
                "the kernel can refuse",
                "the kernel can say no",
                "kernel refuses"
              ]
            }
          ]
        }
      ],
      "independentTask": "Open your task manager and find the process list.\n\nWrite four lines:\n1. the number of processes running,\n2. the name of one process you did not recognise,\n3. one sentence naming which of the three jobs that process most likely depends on: sharing the processor, giving memory, or controlling access,\n4. one sentence on what would happen to the rest of the machine if that process were allowed to write anywhere in memory.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. The count is a number you read, not a guess. The process name is one that was actually on your machine. Lines three and four name one of the three jobs and one concrete consequence. A line that could be written without opening the task manager does not count.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Calling the desktop the operating system.",
          "why": "The desktop is a program the operating system starts, not the operating system itself.",
          "consequence": "People blame the machine for a frozen app the operating system is only scheduling.",
          "avoid": "Open the task manager and see which process is using the processor or memory before blaming the machine."
        },
        {
          "mistake": "Treating a driver like an ordinary app.",
          "why": "Drivers run with the kernel's privilege, so a bad one can do anything the kernel can.",
          "consequence": "A driver from an unknown source can compromise the machine even if you never open it.",
          "avoid": "Install drivers only from the manufacturer, and treat a driver download from anywhere else as code you have not vetted."
        },
        {
          "mistake": "Running everything as administrator to stop the prompts.",
          "why": "The prompt is the boundary becoming visible. Turning it off removes the check for every program you run.",
          "consequence": "One bad program now has the same reach as the kernel.",
          "avoid": "Leave the prompts on, and approve one action at a time rather than the whole session."
        }
      ],
      "nextStep": "Next lesson: Processes, memory and the idea of running. You will read a process list and say which program is actually running.\n\nBefore you move on, submit the four lines from the independent task."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "processes-memory-and-the-idea-of-running",
    "title": "Processes, memory and the idea of \"running\"",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Explain what a process is, and why closing a window is not the same as stopping a program.",
      "tryIt": "Open your task manager.\n\nWindows: Ctrl+Shift+Esc\nmacOS: Activity Monitor\nLinux: System Monitor\n\nFind one process, and write down three things about it: its name, its PID, and the account that owns it. Then close one program's window and look again. Write one line on whether its process is still in the list.",
      "explanation": "A program on disk is a file. When it runs, the operating system loads it into memory and starts executing it, and that running copy is a process. One program can produce many processes: a browser with twelve tabs is a long list of them.\n\nEach process gets its own memory, its own identifier (the PID) and an owner, the account that started it. Memory is handed out and reclaimed constantly. When the machine runs short, the operating system moves data to disk, which is why everything slows at once rather than one thing.\n\nTwo consequences matter for safety. Closing a window is not the same as stopping a program: many programs keep running with no window, which is why \"I closed it\" is not an answer to \"is it still running?\". And a process belongs to an account, so what it may touch depends on who started it.\n\nThe task manager is the honest view: what is running, with a PID, an owner and a memory figure.",
      "questions": [
        {
          "id": "proc-1",
          "prompt": "A browser shows twelve tabs. How many processes is it running?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "At least one per tab, and often more"
            },
            {
              "id": "b",
              "text": "Exactly one, shared by every tab"
            },
            {
              "id": "c",
              "text": "Exactly twelve, never more"
            },
            {
              "id": "d",
              "text": "None until you click a tab"
            }
          ],
          "explanation": "A modern browser puts tabs in separate processes so one bad page cannot take the rest down, and it adds its own processes on top.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "proc-2",
          "prompt": "You close a program's window, and its process is still in the task manager. What does that mean?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The program is still running, with no window"
            },
            {
              "id": "b",
              "text": "The task manager is showing something stale"
            },
            {
              "id": "c",
              "text": "The process cannot be stopped any more"
            },
            {
              "id": "d",
              "text": "The program is about to restart itself"
            }
          ],
          "explanation": "A window is a view. The process is the running program, and plenty of programs keep running after their last window closes.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "proc-3",
          "prompt": "Type the three letters for the number that identifies a running process.",
          "type": "short_answer",
          "explanation": "PID: process identifier. It is the number you quote when you want to talk about one specific process.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "pid"
          ]
        },
        {
          "id": "proc-4",
          "prompt": "In your own words: why is \"I closed the window\" not the same as \"it stopped\"? A complete answer says what a process is, and what closing a window actually ends.",
          "type": "long_answer",
          "explanation": "A process is the running copy of a program. Closing the window ends the window, and the process can keep running in the background.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "what-a-process-is",
              "text": "a process is the running copy of a program",
              "anyOf": [
                "running copy of a program",
                "program that is running",
                "the program running in memory",
                "a running instance",
                "the program loaded and running"
              ]
            },
            {
              "id": "window-is-not-the-process",
              "text": "closing the window does not stop the process",
              "anyOf": [
                "only closes the window",
                "the window closes but the process keeps running",
                "does not stop the process",
                "can keep running in the background",
                "closing the window does not end the process"
              ]
            }
          ]
        }
      ],
      "independentTask": "Open your task manager and find one process you did not start on purpose: a helper, an updater, a background service.\n\nWrite four lines:\n1. its name,\n2. its PID,\n3. the account that owns it,\n4. one sentence on what would break if you ended it right now.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. The name and PID are copied from the list, not guessed. The owner is the account column. The last line names one concrete consequence: a session, an update, a device, or a file that would stop working.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Treating the window as the program.",
          "why": "A window is a view; the process is the running program, and it can keep going after the window closes.",
          "consequence": "Something keeps using memory and network after you believe you closed it.",
          "avoid": "Look for the process in the task manager, not for the window on the desktop."
        },
        {
          "mistake": "Ending a process because it uses a lot of memory.",
          "why": "Memory use is not harm, and some processes hold your session, your files or a device.",
          "consequence": "Unsaved work is lost, or a service stops and something else breaks with it.",
          "avoid": "Read the name and owner first, save your work, and end a process only when you know what it does."
        },
        {
          "mistake": "Assuming a process can touch anything on the machine.",
          "why": "A process runs as an account, and the operating system decides what that account may touch.",
          "consequence": "A permission error looks like a broken program instead of a rule doing its job.",
          "avoid": "Check the owner column when a process cannot open a file or a folder."
        }
      ],
      "nextStep": "Next lesson: Accounts, permissions and why administrator is dangerous. You will read an owner column and know what that account may do.\n\nBefore you move on, submit the four lines from the independent task."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "accounts-permissions-and-why-administrator-is-dangerous",
    "title": "Accounts, permissions and why \"administrator\" is dangerous",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Read an owner column and a permission list, and say what that account is allowed to do.",
      "tryIt": "Find one folder on your machine that you own and one you do not.\n\nWindows: right-click the folder, Properties, Security, and read the names in the list.\nmacOS or Linux: run ls -l on a folder and read the owner column.\n\nWrite two lines: one account with full control, and one that can only read.",
      "explanation": "Every file and every process belongs to an account. Before it allows a read, a write or a change to a setting, the operating system checks that account. That check is the permission system, and it is why the same file opens for one person and refuses another.\n\nTwo kinds of account matter. A standard user can change their own files and settings and nothing else. An administrator can change anything, including the rules themselves.\n\nThat is why \"run as administrator\" is not a convenience. It hands a program the power to change the system, and the program keeps that power for as long as it runs. A malicious program that asks for it and gets it can install, disable or replace anything.\n\nThe safe habit is small: use a standard account for daily work, approve administrator actions one at a time when you know what is asking, and read the name in the prompt before you accept.",
      "questions": [
        {
          "id": "acc-1",
          "prompt": "A standard user tries to change a system-wide setting. What happens?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The operating system refuses, because that account may not change it"
            },
            {
              "id": "b",
              "text": "It changes, and is undone later"
            },
            {
              "id": "c",
              "text": "It changes if the user is quick enough"
            },
            {
              "id": "d",
              "text": "Nothing happens and no message appears"
            }
          ],
          "explanation": "The permission check happens before the change, and it answers with a refusal the system shows you.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "acc-2",
          "prompt": "A program asks to run as administrator. What are you granting?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The power to change the system, for as long as that program runs"
            },
            {
              "id": "b",
              "text": "Faster performance for that program"
            },
            {
              "id": "c",
              "text": "A one-time permission that ends with the click"
            },
            {
              "id": "d",
              "text": "Access to the network only"
            }
          ],
          "explanation": "Administrator power lasts for the life of the process. It is not a single action and it does not expire when the prompt closes.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "acc-3",
          "prompt": "Type the one word for the account type that can change any setting on the machine.",
          "type": "short_answer",
          "explanation": "Administrator. On Linux and macOS the same idea is usually called root.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "administrator"
          ]
        },
        {
          "id": "acc-4",
          "prompt": "In your own words: why is clicking yes on an administrator prompt without reading it the same as having no prompt at all? A complete answer says what the prompt is for, and what the program gets if you accept.",
          "type": "long_answer",
          "explanation": "The prompt is the system asking whether this program may do something privileged. Accepting gives it the power to change the system, so a prompt nobody reads approves everything.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "what-the-prompt-is-for",
              "text": "the prompt is the system asking permission to do something privileged",
              "anyOf": [
                "asking permission",
                "asks whether the program may",
                "the system asking you",
                "asks for permission",
                "permission prompt"
              ]
            },
            {
              "id": "what-it-gets",
              "text": "accepting gives the program power to change the system",
              "anyOf": [
                "gives the program power",
                "the program can change the system",
                "it gets administrator power",
                "grants full control",
                "the program can do anything"
              ]
            }
          ]
        }
      ],
      "independentTask": "Open the permission list of one folder on your machine.\n\nWrite four lines:\n1. the folder,\n2. the account that owns it,\n3. one account with full control,\n4. one account limited to reading.\n\nThen one sentence on what would change if every account had full control.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines plus the sentence. The names are copied from the list you opened, not guessed. The last sentence names a concrete consequence, such as anyone being able to delete or change the files, or to pass that access on.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Using an administrator account for daily work.",
          "why": "Every program you run inherits that power, including one you did not mean to run.",
          "consequence": "A single bad program can change anything on the machine without asking again.",
          "avoid": "Use a standard account, and approve administrator actions one at a time."
        },
        {
          "mistake": "Clicking through permission prompts.",
          "why": "The prompt is the only moment the system asks you.",
          "consequence": "A program gets the power it asked for and you never learn what it was.",
          "avoid": "Read the program name and what it wants before you accept, every time."
        },
        {
          "mistake": "Giving everyone full control to share a folder.",
          "why": "Full control includes changing permissions, so the people you share with can pass that access on.",
          "consequence": "The folder is no longer yours to protect.",
          "avoid": "Give read access where reading is all that is needed."
        }
      ],
      "nextStep": "Next lesson: Programs, scripts and interpreters. You will tell a script from a program by what runs it.\n\nBefore you move on, submit the four lines from the permission list."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "programs-scripts-and-interpreters",
    "title": "Programs, scripts and interpreters",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Tell a script from a compiled program by what has to be present to run it.",
      "tryIt": "Find one program and one script on your machine.\n\nWindows: a .exe in Program Files is a program; a .ps1 or .bat file you can open in Notepad is a script.\nmacOS or Linux: run file on a program in /usr/bin, then cat a .sh script you own.\n\nWrite two lines: what the program needs to run, and what the script needs.",
      "explanation": "A compiled program has already been turned into instructions the processor can run. You can start it and it goes, because the work of translation is done.\n\nA script is still text. Something has to read it and carry out each line, and that something is an interpreter: PowerShell, bash, Python, Node. Remove the interpreter and the script is a text file that does nothing.\n\nThat difference is useful in two directions. A script is easy to read, which is why you can check one before running it, and easy to change, which is why it is also easy for someone else to change. A compiled program hides its instructions from you, so you cannot read what it will do, and you trust the source instead.\n\nThe practical habit: before you run a script, open it and read the first lines and the last lines. If you cannot tell what it does, do not run it. A script that arrives as an attachment is code, not a document.",
      "questions": [
        {
          "id": "run-1",
          "prompt": "A .sh file will not run on a machine with no shell installed. Why?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "A script is text that needs an interpreter to carry out its lines"
            },
            {
              "id": "b",
              "text": "The file is corrupted"
            },
            {
              "id": "c",
              "text": "The file needs to be compiled first"
            },
            {
              "id": "d",
              "text": "Scripts only run on Windows"
            }
          ],
          "explanation": "The script is text. Without the interpreter that reads it, nothing carries out the instructions.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "run-2",
          "prompt": "Which one can you read before you run it?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "A script, because it is text"
            },
            {
              "id": "b",
              "text": "A compiled program, because it is smaller"
            },
            {
              "id": "c",
              "text": "Neither"
            },
            {
              "id": "d",
              "text": "Only a program with a digital signature"
            }
          ],
          "explanation": "Reading a script is possible because the instructions are still text. A compiled program hides them, which is why trust in its source matters more.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "run-3",
          "prompt": "Type the one word for the program that reads a script and carries out its lines.",
          "type": "short_answer",
          "explanation": "Interpreter. PowerShell, bash, Python and Node are all interpreters.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "interpreter"
          ]
        },
        {
          "id": "run-4",
          "prompt": "In your own words: why should you read a script before you run it, and what does a compiled program force you to rely on instead? A complete answer says what a script is, and what you have to trust when you cannot read a program.",
          "type": "long_answer",
          "explanation": "A script is text an interpreter carries out line by line, so you can read it first. A compiled program cannot be read, so you rely on where it came from and who signed it.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "script-is-text",
              "text": "a script is text an interpreter carries out",
              "anyOf": [
                "script is text",
                "text that an interpreter",
                "read line by line",
                "interpreter runs it",
                "the interpreter reads it"
              ]
            },
            {
              "id": "compiled-hides",
              "text": "a compiled program cannot be read so you rely on its source",
              "anyOf": [
                "cannot read it",
                "you cannot read the program",
                "rely on where it came from",
                "trust the source",
                "trust who made it",
                "rely on the source"
              ]
            }
          ]
        }
      ],
      "independentTask": "Find one script on your machine, or write a two-line one yourself.\n\nWrite four lines:\n1. the file name and where it lives,\n2. the interpreter that runs it,\n3. one line of it you can read and understand,\n4. one sentence on what would happen if you ran it without reading the rest.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. The path is a real one on your machine. The interpreter is named. Line three quotes something actually in the file. The last line names a concrete consequence, not a general warning.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Running a script from an attachment without opening it.",
          "why": "A script is code. It arrives looking like a document and runs with your account's permissions.",
          "consequence": "Whatever it does happens as you, including changing files you own.",
          "avoid": "Open it in a text editor first and read the first and last lines before running anything."
        },
        {
          "mistake": "Believing a compiled program is safe because you cannot read it.",
          "why": "Not being able to read the instructions is not the same as the instructions being safe.",
          "consequence": "Trust is placed in a file that has earned none.",
          "avoid": "Trust the source and the signature, not the file type, and treat an unsigned program from an unknown place as suspect."
        },
        {
          "mistake": "Changing a script you do not understand to make it run.",
          "why": "The change is code too, and it runs with the same permissions as the rest of the file.",
          "consequence": "A working script is broken, or a safety check is removed to get past an error.",
          "avoid": "Read the line that failed and change only that, keeping a copy of the original."
        }
      ],
      "nextStep": "Next lesson: Client, server and the request that starts everything. You will follow one request from your browser to a server and back.\n\nBefore you move on, submit the four lines from the script you read."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "client-server-and-the-request-that-starts-everything",
    "title": "Client, server and the request that starts everything",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Follow one request from your browser to a server and back, and name which step failed when a page will not load.",
      "tryIt": "Open any page in your browser, press F12, choose the Network tab, then reload the page.\n\nFind the first request in the list and click it. Note three things: the address it asked for, the status code, and one response header.\n\nWrite the three down.",
      "explanation": "Your browser is a client. A server is a computer that answers it. The request names what you want, and the answer comes back as a status code, some headers, and usually a body: the page itself.\n\nThe order is the part worth holding. Your computer turns the name into an address first, which is DNS. Then it opens a connection to that address on a specific port. Then the request goes out and the response comes back. Then the browser decides what to draw.\n\nThat order is why three failures look the same on screen but are different problems: the name never resolved, the port never answered, or the server answered with an error. The browser says which, and the status code is the server speaking for itself. 404 means the server is fine and the thing is not there. 500 means the server broke.\n\nTwo pieces finish the picture. Caching lets your browser, or a server in between, answer without asking the real server at all. Cookies are how a server recognises you between requests, because a request carries no memory of the last one.",
      "questions": [
        {
          "id": "req-1",
          "prompt": "When you type an address, which side sends the request?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The client, meaning your browser"
            },
            {
              "id": "b",
              "text": "The server"
            },
            {
              "id": "c",
              "text": "Your router"
            },
            {
              "id": "d",
              "text": "The DNS resolver"
            }
          ],
          "explanation": "Your browser asks and the server answers. The same machine can be both, in different conversations.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "req-2",
          "prompt": "The browser says the name could not be resolved. Which step failed?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "The name lookup, before any connection was made"
            },
            {
              "id": "b",
              "text": "The server returned an error"
            },
            {
              "id": "c",
              "text": "The page came from a cache"
            },
            {
              "id": "d",
              "text": "The cookie was rejected"
            }
          ],
          "explanation": "Resolution happens before a connection exists, so no request ever reached a server.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "req-3",
          "prompt": "Type the name for the three-digit number a server sends back to say how a request went.",
          "type": "short_answer",
          "explanation": "Status code. 200 means the request worked, 404 means the thing is not there, 500 means the server broke.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "status code",
            "http status code",
            "status"
          ]
        },
        {
          "id": "req-4",
          "prompt": "In your own words: describe what happens between typing an address and seeing the page, and why the order matters when something fails. A complete answer names at least two steps in the order they happen, and says what knowing which step failed lets you do.",
          "type": "long_answer",
          "explanation": "The name is turned into an address, a connection is opened to that address on a port, the request goes out, the response comes back and the browser draws it. Because the steps happen in that order, knowing which one failed rules out everything after it, so you check one thing instead of guessing.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "name-to-address",
              "text": "the name is turned into an address",
              "anyOf": [
                "name is turned into an address",
                "name lookup",
                "dns",
                "resolve the name",
                "name is resolved",
                "look up the address",
                "turns the name into"
              ]
            },
            {
              "id": "request-and-response",
              "text": "the request goes out and the response comes back",
              "anyOf": [
                "request goes out",
                "sends a request",
                "server answers",
                "response comes back",
                "server sends back",
                "gets a response",
                "answer comes back"
              ]
            },
            {
              "id": "order-narrows",
              "text": "knowing which step failed rules out the later ones",
              "anyOf": [
                "which step failed",
                "rules out",
                "narrow",
                "where to look",
                "do not have to guess",
                "instead of guessing",
                "tells you whether"
              ]
            }
          ]
        }
      ],
      "independentTask": "Open any page, press F12, open the Network tab and reload the page.\n\nWrite four lines:\n1. the address of the first request in the list,\n2. its status code,\n3. the name and the value of one response header,\n4. one sentence: did the answer come from the network or from your browser's cache, and which word in the panel told you?",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. The address is one from the list. The status code is a real three-digit number. The header name and value are copied from the panel. The last line names the word you saw and says network or cache to match it. A line that could be written without opening the panel does not count.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Blaming the server when the name never resolved.",
          "why": "A name that does not resolve never reaches a server, so nothing on the server was involved.",
          "consequence": "Time goes into checking a server that was never asked.",
          "avoid": "Read the browser's own wording first: it says whether the name failed or the connection failed."
        },
        {
          "mistake": "Reading the page and never the status code.",
          "why": "The page is drawn by the browser, while the status code is the server's own statement about the request.",
          "consequence": "Not found and server error look the same, so the wrong thing gets fixed.",
          "avoid": "Open the Network tab and read the code next to the request before deciding what broke."
        },
        {
          "mistake": "Assuming the page you see came from the server just now.",
          "why": "A cache can answer without the server being asked at all.",
          "consequence": "A fix looks like it did not work, or an old page looks like the current one.",
          "avoid": "Check the Size column for a cache label, and hard-reload when you are testing a change."
        }
      ],
      "nextStep": "Next lesson: A safe place to practise. You will set up one place where breaking things costs nothing.\n\nBefore you move on, submit the four lines from the Network tab."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "a-safe-place-to-practise",
    "title": "A safe place to practise",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Set up one place where a mistake costs nothing, before you run a single unfamiliar command.",
      "tryIt": "Find out whether your computer can run a virtual machine.\n\nWindows: open Task Manager, go to the Performance tab, choose CPU, and look for Virtualisation.\nmacOS: in Terminal, run sysctl kern.hv_support.\nLinux: in a terminal, run egrep -c '(vmx|svm)' /proc/cpuinfo.\n\nWrite the answer down. Do not install anything yet.",
      "explanation": "You will run commands you have never run before, and some of them will be wrong. The fix is not confidence, it is separation: one place where a mistake costs nothing.\n\nThere are three practical options. A virtual machine is a whole computer inside a file, run by software called a hypervisor; you can snapshot it and roll back. A container is lighter: one process with its own filesystem. An old laptop or a spare machine works and costs nothing but desk space.\n\nFor the first release you need none of them, because every exercise runs in your own account and changes nothing. Set one up anyway before the lessons that ask you to run commands, and take a snapshot while it is clean.\n\nA snapshot is not a backup. A snapshot lives with the machine it belongs to, so it protects you from a bad command, not from a lost laptop or a failing disk. A snapshot is for experiments you expect to undo. A backup is for what you cannot recreate, and it lives somewhere the machine cannot take with it.",
      "questions": [
        {
          "id": "safe-1",
          "prompt": "What is the point of a virtual machine while you are learning?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "A mistake inside it costs nothing you care about"
            },
            {
              "id": "b",
              "text": "It makes commands run faster"
            },
            {
              "id": "c",
              "text": "It hides your address from the internet"
            },
            {
              "id": "d",
              "text": "It is required before you can install Linux"
            }
          ],
          "explanation": "The point is separation. The virtual machine can be thrown away and rebuilt, so an experiment that goes wrong costs you nothing.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "safe-2",
          "prompt": "Which one protects you if your laptop is lost?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "A backup kept somewhere else"
            },
            {
              "id": "b",
              "text": "A snapshot of the virtual machine"
            },
            {
              "id": "c",
              "text": "A second user account"
            },
            {
              "id": "d",
              "text": "A longer password"
            }
          ],
          "explanation": "A snapshot lives with the machine it belongs to. A backup lives somewhere the machine cannot take with it.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "safe-3",
          "prompt": "Type the word for the software that runs a virtual machine.",
          "type": "short_answer",
          "explanation": "Hypervisor. It runs the virtual machine and hands it a share of the real hardware.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "hypervisor"
          ]
        },
        {
          "id": "safe-4",
          "prompt": "In your own words: why is a snapshot not a backup? A complete answer says where a snapshot lives, what it protects against, and what a backup covers that a snapshot does not.",
          "type": "long_answer",
          "explanation": "A snapshot lives with the machine it belongs to, so it protects you from a bad command you want to undo. A backup is a copy kept somewhere else, so it also survives losing the machine itself: a stolen laptop, a failed disk, a spilled drink.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "lives-with-machine",
              "text": "a snapshot lives with the machine it belongs to",
              "anyOf": [
                "lives with the machine",
                "same machine",
                "on the same disk",
                "part of the machine",
                "stays with the machine",
                "saved on the machine"
              ]
            },
            {
              "id": "undo-a-mistake",
              "text": "a snapshot protects you from a bad command you want to undo",
              "anyOf": [
                "bad command",
                "mistake",
                "undo",
                "roll back",
                "rollback",
                "wrong command",
                "experiment"
              ]
            },
            {
              "id": "copy-somewhere-else",
              "text": "a backup is a copy kept somewhere else, so it survives losing the machine",
              "anyOf": [
                "somewhere else",
                "another device",
                "off the machine",
                "external drive",
                "cloud",
                "lost laptop",
                "stolen",
                "disk fails",
                "drive fails",
                "separate copy"
              ]
            }
          ]
        }
      ],
      "independentTask": "Find out whether your machine can run a virtual machine, then write down a plan.\n\nWrite four lines:\n1. the answer your machine gave about virtualisation, and the check you ran to get it,\n2. the option you would use: a virtual machine, a container, or a spare machine,\n3. where the snapshot would be stored,\n4. one sentence naming the thing a snapshot would not save you from.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. Line one names the check you actually ran, not a guess. Line two picks one of the three options. Line three names a real place. Line four names something that destroys the machine itself, such as a lost laptop or a failed disk.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Testing a command on the machine you care about, just this once.",
          "why": "There is no undo for a command that has already run with your rights.",
          "consequence": "The one time it goes wrong, it goes wrong where your files are.",
          "avoid": "Run unfamiliar commands in the throwaway place first, even when the command looks harmless."
        },
        {
          "mistake": "Treating a snapshot as a backup.",
          "why": "A snapshot lives with the machine it belongs to, so it disappears with the machine.",
          "consequence": "You find out you had no copy only after the laptop is gone.",
          "avoid": "Keep a copy somewhere else, and restore from it once so you know it works."
        },
        {
          "mistake": "Sharing a folder you care about into the virtual machine.",
          "why": "A shared folder is reachable from inside, so a mistake there is a mistake on your real files.",
          "consequence": "The separation you built is gone at the exact moment it was needed.",
          "avoid": "Give the virtual machine its own disk space, and copy files in and out on purpose."
        }
      ],
      "nextStep": "Next lesson: The three things beginners break, and the habit that prevents all three.\n\nBefore you move on, submit the four lines from your plan."
    }
  },
  {
    "courseSlug": "computing-fundamentals",
    "lessonSlug": "the-three-things-beginners-break-and-the-habit-that-prevents-all-three",
    "title": "The three things beginners break, and the habit that prevents all three",
    "contentVersion": "2.0",
    "screens": {
      "objective": "Name the three most common self-inflicted losses and apply one habit to each.",
      "tryIt": "Pick one folder you would miss if it disappeared.\n\nWrite four lines:\n1. the folder's path,\n2. where a second copy of it lives,\n3. the date you last opened that copy,\n4. one sentence naming what would be lost if the disk failed tonight.\n\nDo not delete or copy anything yet.",
      "explanation": "Beginners lose work in three ways: they delete something they meant to keep, they run a command in the wrong folder, and they lock themselves out of their own account.\n\nThe habit that prevents all three is the same: check the target, then act. Before deleting, read the full path. Before running a command that changes files, run pwd and look at where you are. Before changing a password or a permission, ask what happens if you get it wrong and whether you can undo it.\n\nBackups are the second half. Three copies, on two kinds of storage, with one copy somewhere else. A backup you have never restored is a hope, not a backup.\n\nThe recycle bin is a weak safety net: it gets emptied, many command line tools skip it, and on most servers it does not exist. Version history in a cloud drive is stronger, but only for files that were actually syncing. Before you touch a folder that matters, know which of the two covers it. If neither does, copy it somewhere else first.",
      "questions": [
        {
          "id": "break-1",
          "prompt": "You are about to delete a folder. Which check prevents most of these losses?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "Read the full path and confirm it is the folder you mean"
            },
            {
              "id": "b",
              "text": "Empty the recycle bin first"
            },
            {
              "id": "c",
              "text": "Run the command as administrator"
            },
            {
              "id": "d",
              "text": "Check how much space the folder uses"
            }
          ],
          "explanation": "The path is the whole check. A delete command does what the path says, so reading the path is what stops the wrong thing from going.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "break-2",
          "prompt": "Your only backup sits on the same external drive as your files. What is wrong?",
          "type": "single_choice",
          "options": [
            {
              "id": "a",
              "text": "One drive failure takes both copies"
            },
            {
              "id": "b",
              "text": "The backup is too small"
            },
            {
              "id": "c",
              "text": "External drives cannot hold backups"
            },
            {
              "id": "d",
              "text": "Nothing, that is the 3-2-1 rule"
            }
          ],
          "explanation": "Three copies on two kinds of storage, one of them somewhere else. Two copies on one drive is one failure away from none.",
          "label": "checked_by_site",
          "correctOptionIds": [
            "a"
          ]
        },
        {
          "id": "break-3",
          "prompt": "Type the command that prints the folder you are currently in.",
          "type": "short_answer",
          "explanation": "pwd, short for print working directory. Run it before any command that changes files.",
          "label": "checked_by_site",
          "acceptedAnswers": [
            "pwd",
            "print working directory"
          ]
        },
        {
          "id": "break-4",
          "prompt": "In your own words: why is a backup you have never restored not yet a backup? A complete answer says what a restore proves, and what the three copies on two kinds of storage with one somewhere else actually protect against.",
          "type": "long_answer",
          "explanation": "A restore proves the copy is complete and can be opened, which is the only thing that makes it a backup rather than a hope. Three copies on two kinds of storage with one somewhere else protect against one device failing, and against losing the place the machine sits in, such as a theft or a fire.",
          "label": "checked_by_site",
          "grading": {
            "method": "required_points"
          },
          "minPointsToPass": 2,
          "requiredPoints": [
            {
              "id": "restore-proves",
              "text": "a restore proves the copy works",
              "anyOf": [
                "restore",
                "proves",
                "proof",
                "you have tested",
                "it opens",
                "can be opened",
                "tested it"
              ]
            },
            {
              "id": "one-drive-failure",
              "text": "three copies on two kinds of storage protects against one device failing",
              "anyOf": [
                "one drive",
                "device fails",
                "disk fails",
                "drive fails",
                "one failure",
                "same drive"
              ]
            },
            {
              "id": "somewhere-else",
              "text": "one copy somewhere else protects against losing the place the machine is in",
              "anyOf": [
                "somewhere else",
                "different place",
                "off site",
                "another location",
                "theft",
                "fire",
                "stolen",
                "flood"
              ]
            }
          ]
        }
      ],
      "independentTask": "Pick one folder you would miss, then write four lines:\n1. its full path,\n2. where a second copy of it lives, if one does,\n3. the date you last opened that copy,\n4. one sentence naming the concrete files you would lose if the disk failed tonight.",
      "evidence": {
        "required": true,
        "kind": "written_response",
        "rubric": "Four lines. The path is real. Line two names a place that is not the same disk, or says there is none. Line three is a date, and 'never' is an honest answer meaning the copy is unproven. Line four names specific files or folders, not 'everything'.",
        "label": "your_own_word"
      },
      "mistakes": [
        {
          "mistake": "Deleting by name without reading the path.",
          "why": "A delete command does not use the recycle bin, and a wildcard can match more than you pictured.",
          "consequence": "The folder you meant to keep is gone with no undo.",
          "avoid": "Print the path, list what will match, then delete."
        },
        {
          "mistake": "Keeping the only backup on the same drive as the original.",
          "why": "One failure takes both copies.",
          "consequence": "The backup dies with the thing it was meant to save.",
          "avoid": "Keep one copy on different storage in a different place."
        },
        {
          "mistake": "Changing your account's password or permissions with no way back.",
          "why": "The account you are locking yourself out of is the one you would use to fix it.",
          "consequence": "You lose access to your own machine and have to reinstall.",
          "avoid": "Test the change on a second account, and keep a recovery path you have used before."
        }
      ],
      "nextStep": "That is the end of Computing Fundamentals. Next course: Linux Fundamentals, starting with What a shell is.\n\nBefore you move on, submit the four lines about the folder you checked."
    }
  }
];

export const lessonScreensBySlug = Object.fromEntries(
  lessonScreens.map((entry) => [entry.lessonSlug, entry])
);

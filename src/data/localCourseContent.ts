export const USE_LOCAL_CONTENT = true;

export type LocalLessonKnowledgeCheck = {
  question?: string;
  options?: string[];
  answer?: string;
  explanation?: string;
};

export type LocalLessonQuestion = {
  id: string;
  prompt: string;
  type?: "single_choice" | "multi_choice" | "short_answer" | "long_answer";
  options?: Array<{ id?: string; text?: string }>;
  explanation?: string;
  label?: "checked_by_site" | "your_own_word" | "not_graded";
};

export type LocalLessonScreens = {
  objective?: string;
  tryIt?: string;
  explanation?: string;
  questions?: LocalLessonQuestion[];
  independentTask?: string;
  evidence?: { required?: boolean; kind?: string; rubric?: string; label?: string };
  mistakes?: Array<{ mistake?: string; why?: string; consequence?: string; avoid?: string }>;
  nextStep?: string;
};

export type LocalLesson = {
  title: string;
  slug: string;
  order?: number;
  objective?: string;
  body?: string;
  practice?: string;
  knowledgeCheck?: LocalLessonKnowledgeCheck;
  screens?: LocalLessonScreens;
  estimatedMinutes?: number;
  contentVersion?: string;
  reviewedAt?: string | null;
  reviewedBy?: string;
  references?: Array<{ title?: string; url?: string }>;
};

export type LocalModule = {
  title: string;
  slug: string;
  order?: number;
  description?: string;
  content?: string;
  type?: string;
  duration?: number;
  points?: number;
  resources?: Array<{ title?: string; url?: string }>;
  quizQuestions?: unknown[];
  labReference?: string;
  lessons?: LocalLesson[];
};

export type LocalCourse = {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category?: string;
  topic?: string;
  difficulty?: string;
  icon?: string;
  color?: string;
  prerequisites?: string[];
  learningOutcomes?: string[];
  tags?: string[];
  totalDuration?: number;
  totalPoints?: number;
  moduleCount?: number;
  modules?: LocalModule[];
  isActive?: boolean;
  isPublished?: boolean;
  contentVersion?: string;
  updatedAt?: string;
  references?: Array<{ title?: string; url?: string }>;
};

export const localCourseContent: Record<string, LocalCourse> = {
  "computing-fundamentals": {
    "id": "",
    "title": "Computing Fundamentals",
    "slug": "computing-fundamentals",
    "description": "What a computer actually does with data, what an operating system is responsible for, how software runs, and how to set up a safe place to practise before you touch anything else.",
    "shortDescription": "What a computer actually does with data, what an operating system is responsible for, how software runs, and how to set up a safe place to practise before you touch anything else.",
    "category": "Beginner",
    "topic": "General",
    "difficulty": "beginner",
    "icon": "book-open",
    "color": "#22d3ee",
    "prerequisites": [],
    "learningOutcomes": [],
    "tags": [],
    "totalDuration": 150,
    "totalPoints": 200,
    "moduleCount": 4,
    "updatedAt": "2027-01-01",
    "modules": [
      {
        "title": "What a computer actually does",
        "slug": "what-a-computer-actually-does",
        "order": 1,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 45,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Input, process, output, store",
            "slug": "input-process-output-store",
            "order": 1,
            "objective": "name the four jobs every computer does and place a real example in each.",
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
                  "explanation": "The screen is where the result leaves the computer, so it is output. The addition happened in the processor before the number was drawn.",
                  "label": "checked_by_site"
                },
                {
                  "id": "ipo-2",
                  "prompt": "A website still shows your shopping cart after you close the tab. Which job kept it? Type one word.",
                  "type": "short_answer",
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
            },
                        "body": "Every computer, from a phone to a server, does four things in a loop. It takes **input** from the outside world, **processes** that input with a set of instructions, produces **output**, and **stores** what it needs to keep. A calculator is the cleanest example: you press keys (input), the chip adds (process), the screen shows a number (output), and the memory key keeps a value for later (store).\n\nSecurity work is mostly about the gap between what a system is supposed to do and what it actually does. To find that gap you have to know which of the four jobs is happening where. When a login form is attacked, the input is the username and password, the process is the comparison against stored data, the output is a session, and the store is the database that holds the account. Attackers aim at the input, the process, or the store, and defenders have to cover all three.\n\nA file server does the same four jobs at scale: the input is a request from another machine, the process is a lookup and a permission check, the output is the file, and the store is the disk array behind it. Security work adds a fifth question at each step: who decided that this input was allowed to reach this process? Most real incidents turn out to be a missing check at exactly that point rather than a clever trick. The attacker does not usually break the lock. They find the door nobody remembered to fit one to.",
            "practice": "open any app on your computer and write one sentence for each of the four jobs it performs.",
            "knowledgeCheck": {
              "question": "a website saves your shopping cart after you close the tab. Which of the four jobs is that?",
              "options": [
                "A. Input",
                "B. Process",
                "C. Output",
                "D. Store"
              ],
              "answer": "D. The cart is kept for later, which is storage. If it vanished on close, the site would be doing only the first three.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Bits, bytes and why size matters",
            "slug": "bits-bytes-and-why-size-matters",
            "order": 2,
            "objective": "explain what a bit and a byte are, and read a file size without confusion.",
"screens": {
              "objective": "Read a file size and say whether it is plausible for what the file claims to be.",
              "tryIt": "Open your file manager and sort a folder by size.\n\nFind the largest file and the smallest file you can see, and write down both sizes exactly as the file manager shows them.\n\nThen answer two questions in writing: how many bytes are in one kilobyte as your computer counts it, and how many as the company that sold you the drive counts it? Guess if you are not sure. You will check both answers on the next screen.",
              "explanation": "A bit is one yes or no. Eight bits make a byte, and a byte can hold 256 different values, which is why text, images and programs are all just patterns of bytes.\n\nSizes step up by roughly a thousand, and the word roughly is the problem. A drive maker counts 1000 bytes to a kilobyte; operating systems traditionally count 1024. That is why a drive sold as 1 TB shows about 931 GB, and nobody is cheating you: two definitions are in use.\n\nSize is how you notice something is wrong. A 4 KB file named holiday-photo.jpg is not a photo. A 900 MB invoice attachment is not an invoice. A log file that grew a gigabyte overnight is a signal.\n\nThe first bytes of a file, its magic bytes, say what the file really is regardless of its name, and the extension is only a label that tells the system which program to open it with. Renaming a picture to .txt does not make it text.",
              "questions": [
                {
                  "id": "bits-1",
                  "prompt": "How many different values can one byte hold? Type the number.",
                  "type": "short_answer",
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
                  "explanation": "A real photo of any normal size is far larger. A 4 KB file with an image extension is the shape of a fake attachment or a placeholder, so it earns a look at its first bytes before it is opened.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Produce one file whose size and name disagree, and describe it.\n\nIf you already have such a file, use it. If not, make one: copy any small text file and rename the copy so it ends in .jpg.\n\nWrite four lines: the full path, the size in bytes, what a hex view of the first bytes shows if you can open one (or say plainly that you could not), and one sentence on what the size told you before you opened it.",
              "evidence": {
                "required": true,
                "kind": "computed_value",
                "rubric": "Make a text file that contains exactly this text and nothing else: zerodayguardian - then read its size in bytes and submit the number. On Windows, right-click in a folder, New, Text Document, type the text, save, then right-click the file, Properties, and read Size. The server recomputes the size from the text itself, so it checks the number rather than taking your word for it. If your editor adds a line break at the end, that is allowed.",
                "label": "checked_by_site"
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
            },
                        "body": "A computer stores everything as bits. A bit is a single yes or no, 1 or 0. Eight bits make a byte, and one byte can hold 256 different values. Text, images, passwords and programs are all patterns of bytes; the difference is only in how they are read.\n\nSizes stack in steps of roughly a thousand: a kilobyte, a megabyte, a gigabyte, a terabyte. The word \"roughly\" matters. Operating systems traditionally count 1024 bytes to a kilobyte, while drive manufacturers count 1000, which is why a \"1 TB\" drive shows as about 931 GB in your file manager. Nobody is cheating you; two definitions are in use.\n\nWhy a beginner should care: size is how you notice something is wrong. A 4 KB text file that should be a holiday photo is suspicious. A 900 MB \"invoice\" attachment is suspicious. A log file growing by a gigabyte overnight is a signal.\n\nText is a mapping, not magic. The letter A is the number 65 in ASCII and in UTF-8, which is why a file opened with the wrong encoding shows question marks or stray characters instead of words. Two related words are worth knowing. A hexadecimal view shows the same bytes as pairs of digits, which is how analysts read file headers. And the first few bytes of a file, sometimes called its magic bytes, identify what the file really is regardless of its name, which is why a suspicious attachment can be identified without opening it. Compression is why a 3 MB photo can arrive as 800 KB: the same information, stored more cleverly, with no loss for a human eye and total loss for an investigator who needed the original.",
            "practice": "open your file manager, find your largest three files, and note their sizes. Then find one file smaller than 5 KB and open it in a text editor.",
            "knowledgeCheck": {
              "question": "how many different values can one byte hold?",
              "options": [],
              "answer": "256 (2 to the power of 8).",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "2.1",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Files, folders and paths",
            "slug": "files-folders-and-paths",
            "order": 3,
            "objective": "read a path out loud and know where it points before you act on it.",
            "body": "A path is an address. On Windows it looks like `C:\\Users\\Asha\\Documents\\notes.txt`. On Linux and macOS it looks like `/home/asha/notes.txt`. The pieces are folders separated by a slash, ending in a file name, and the last part is the name you actually use.\n\nTwo kinds of path matter. An **absolute** path starts at the root of the drive and always points to the same place. A **relative** path starts from wherever you currently are, which is why the same short name can mean two different files in two different folders. `..` means one folder up, `.` means here, and `~` means your home folder on Linux and macOS.\n\nThis is a safety lesson, not a trivia lesson. Almost every \"I deleted the wrong thing\" story starts with a path the person did not read. Before you run a command that changes files, say the path out loud and check the last two folders.\n\nTwo things mislead beginners. The extension is a label the operating system uses to choose a program, not proof of what is inside: renaming a picture to .txt does not make it text, and renaming a program does not make it safe. And on Windows a large part of what an application keeps lives in a hidden AppData folder inside your user profile, which is why copying the program folder does not copy your settings, and why clearing the wrong folder breaks an application without deleting the program itself. A shortcut is not the file either. It points at one, and deleting the shortcut leaves the target untouched, which is the opposite of what people expect when they tidy a desktop.",
            "practice": "open a terminal, run `pwd` to see where you are, then `cd ..` and run `pwd` again. Notice that you moved without naming a destination.",              "screens": {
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
                    "label": "checked_by_site"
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
                    "label": "checked_by_site"
                  },
                  {
                    "id": "path-3",
                    "prompt": "Type the two characters that mean one folder up.",
                    "type": "short_answer",
                    "explanation": "Two dots, no space. One dot means the folder you are in.",
                    "label": "checked_by_site"
                  },
                  {
                    "id": "path-4",
                    "prompt": "In your own words: why is reading a path before you act a safety habit rather than tidiness? A complete answer says what a relative path depends on, and what a file's name does not prove.",
                    "type": "long_answer",
                    "explanation": "A relative path is resolved against the folder you are standing in, so the same short path can mean two different files. A name and its extension only decide which program opens the file; they prove nothing about what is inside.",
                    "label": "checked_by_site"
                  }
                ],
                "independentTask": "Make a folder called zdg-paths on your desktop, and inside it one file called notes.txt whose exact content is:\n\nmy first safe path\n\nWrite it with a command so the bytes are exact.\n\nWindows PowerShell:\n[IO.File]::WriteAllText(\"$HOME\\Desktop\\zdg-paths\\notes.txt\",\"my first safe path\")\n\nLinux or macOS:\nmkdir -p ~/Desktop/zdg-paths && printf 'my first safe path' > ~/Desktop/zdg-paths/notes.txt\n\nThen move into that folder and print the hash of the file.\n\nWindows:\nGet-FileHash notes.txt -Algorithm SHA256\n\nLinux or macOS:\nsha256sum notes.txt\n\nSubmit the hash your terminal printed.",
                "evidence": {
                  "required": true,
                  "kind": "computed_value",
                  "rubric": "The hash your terminal printed for notes.txt, copied whole. The server recomputes the SHA-256 of the same text, so a match proves the file exists with exactly that content. The path itself is not machine-checked; the hash is.",
                  "label": "checked_by_site"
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
              },

            "knowledgeCheck": {
              "question": "on Linux, what does `cd ~/projects` do?",
              "options": [],
              "answer": "it changes to the projects folder inside your home folder, whatever your current directory was.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Text is a mapping: hex and base64",
            "slug": "text-is-a-mapping-hex-and-base64",
            "order": 4,
            "objective": "Read the same bytes three ways - as text, as hex, as base64 - and convert between them without a website.",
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
                  "explanation": "Three bytes, four characters. That is why the output is about a third longer.",
                  "label": "checked_by_site"
                },
                {
                  "id": "enc-3",
                  "prompt": "A base64 value ends with one = sign. What is that sign doing there?",
                  "type": "short_answer",
                  "explanation": "= pads the output so its length stays a multiple of four when the input did not divide evenly by three.",
                  "label": "checked_by_site"
                },
                {
                  "id": "enc-4",
                  "prompt": "In your own words: why is base64 not encryption? A complete answer says what anyone can do with a base64 value without any key, and what that means for anything hidden with it.",
                  "type": "long_answer",
                  "explanation": "Base64 is a mapping, not a lock. Anyone holding the value can turn it back into the original text in one step, because no key is involved. That means it hides nothing from anyone who sees it: it exists to carry bytes through channels that expect text, and a password stored that way is a password published.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Encode the exact text zeroday in base64, with no line break at the end, and submit the result.\n\nWindows PowerShell:\n[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('zeroday'))\n\nLinux or macOS:\nprintf zeroday | base64\n\nSubmit the exact output your terminal printed.",
              "evidence": {
                "required": true,
                "kind": "computed_value",
                "rubric": "The value your terminal printed, exactly, with no spaces around it. The server recomputes the base64 of the same text, so it checks the result rather than taking your word for it.",
                "label": "checked_by_site"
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
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0"
          }
        ]
      },
      {
        "title": "Operating systems",
        "slug": "operating-systems",
        "order": 2,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 45,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "What an operating system is responsible for",
            "slug": "what-an-operating-system-is-responsible-for",
            "order": 1,
            "objective": "explain the job of an operating system in one paragraph, without jargon.",
            "body": "An operating system sits between the hardware and the programs you run. It does four jobs: it decides which program gets the processor and for how long, it hands out memory, it manages files on storage, and it controls access to devices and to other users' data. Windows, Linux, macOS, Android and iOS are all doing the same four jobs.\n\nThe important split is between **kernel space** and **user space**. The kernel is the part with real power: it can touch memory, hardware and every file. Ordinary programs run in user space, where they cannot touch anything the operating system has not handed them. A program that needs something privileged has to ask the kernel through a controlled doorway, and that doorway is where a huge amount of security history lives.\n\nTwo parts of that job deserve a name. The scheduler decides which program runs next, which is why one runaway program can make the whole machine feel slow: it is not stealing your files, it is taking the processor's turns. Drivers are the small pieces of code that talk to hardware, and they run with enough privilege that a badly written or malicious one can crash the machine or compromise it. That is why drivers are a regular target, and why a driver from an unknown source deserves the same suspicion as a program. The operating system also decides what starts automatically at boot and which accounts may log in when. Both are settings an attacker wants to change and a defender should know how to read.",
            "practice": "open your system settings and find the OS version and build number. Write it down; you will need it whenever you install a tool.",              "screens": {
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
                    "label": "checked_by_site"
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
                    "label": "checked_by_site"
                  },
                  {
                    "id": "os-3",
                    "prompt": "Type one word for the layer that runs with full access to the hardware.",
                    "type": "short_answer",
                    "explanation": "The kernel is the privileged layer; everything else runs in user space.",
                    "label": "checked_by_site"
                  },
                  {
                    "id": "os-4",
                    "prompt": "In your own words: why does the split between kernel space and user space make a computer safer? A complete answer says what a user-space program cannot do directly, and what has to happen before it can do anything privileged.",
                    "type": "long_answer",
                    "explanation": "A user-space program has no direct access to hardware or to another program's memory. To do anything privileged it must ask the kernel through a system call, and the kernel can refuse, so a bug or a bad intention is contained.",
                    "label": "checked_by_site"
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
              },

            "knowledgeCheck": {
              "question": "why does the split between kernel space and user space make a computer safer?",
              "options": [],
              "answer": "a normal program cannot reach memory or hardware it was not given, so a bug in that program is contained instead of taking down or taking over the machine.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Processes, memory and the idea of \"running\"",
            "slug": "processes-memory-and-the-idea-of-running",
            "order": 2,
            "objective": "explain what a process is and why closing a window is not the same as stopping a program.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "proc-3",
                  "prompt": "Type the three letters for the number that identifies a running process.",
                  "type": "short_answer",
                  "explanation": "PID: process identifier. It is the number you quote when you want to talk about one specific process.",
                  "label": "checked_by_site"
                },
                {
                  "id": "proc-4",
                  "prompt": "In your own words: why is \"I closed the window\" not the same as \"it stopped\"? A complete answer says what a process is, and what closing a window actually ends.",
                  "type": "long_answer",
                  "explanation": "A process is the running copy of a program. Closing the window ends the window, and the process can keep running in the background.",
                  "label": "checked_by_site"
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
            },
            "body": "A program on disk is a file. When it runs, the operating system loads it into memory and starts executing it; that running copy is a **process**. One program can produce many processes, which is why a browser with twelve tabs shows up as a long list.\n\nEach process gets its own memory space, its own identifier, and an owner (the user account that started it). Memory is handed out and reclaimed constantly; when a machine runs out, the operating system starts moving data to disk, which is why everything gets slow at once.\n\nThis matters for two reasons. First, \"it is still running in the background\" is usually true, and background processes are how persistence works in real attacks. Second, permissions follow the process: a process started by an administrator can do things your normal programs cannot, which is why \"just run it as admin\" is a sentence to slow down on.\n\nMemory is finite and shared, so the operating system moves data between memory and disk constantly. When a program asks for more than the machine has, the system starts swapping and everything slows down at once, which is why a full disk and a full memory often look the same from the outside. A memory leak is a program that keeps asking for memory and never gives it back. Restarting clears it, which is why turning something off and on again fixes so many problems without explaining any of them. A thread is the smaller unit inside a process: one program can run several threads at once, and a single stuck thread is often what makes an application freeze while the rest of it is still alive.",
            "practice": "open your activity monitor or task manager, sort by memory, and look at the top three. Identify one you cannot explain.",
            "knowledgeCheck": {
              "question": "two windows of the same application are closed, but the application still uses memory. What does that tell you?",
              "options": [],
              "answer": "processes started by it are still running; closing a window does not necessarily end the program.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Accounts, permissions and why \"administrator\" is dangerous",
            "slug": "accounts-permissions-and-why-administrator-is-dangerous",
            "order": 3,
            "objective": "explain what an account is for and why everyday work should not use an admin account.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "acc-3",
                  "prompt": "Type the one word for the account type that can change any setting on the machine.",
                  "type": "short_answer",
                  "explanation": "Administrator. On Linux and macOS the same idea is usually called root.",
                  "label": "checked_by_site"
                },
                {
                  "id": "acc-4",
                  "prompt": "In your own words: why is clicking yes on an administrator prompt without reading it the same as having no prompt at all? A complete answer says what the prompt is for, and what the program gets if you accept.",
                  "type": "long_answer",
                  "explanation": "The prompt is the system asking whether this program may do something privileged. Accepting gives it the power to change the system, so a prompt nobody reads approves everything.",
                  "label": "checked_by_site"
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
            },
            "body": "An account is how a computer knows who is asking. Every file and process is tied to an account, and the operating system checks that account before allowing an action. There are two questions hiding in that check: who are you (**authentication**) and what are you allowed to do (**authorisation**).\n\nAdministrator or root accounts can do anything, including deleting the operating system. That power is needed for installing software and changing system settings, and it is exactly what malware wants. If you browse the web and read email as an administrator, one mistake is a whole-machine mistake. Working in a normal account and approving admin actions one at a time limits the damage to one decision.\n\nThree habits follow from this. Use a standard account for daily work and approve admin actions one at a time, which is what the prompt on Windows and sudo on Linux are for: they turn a permanent power into a single decision. Never share an account between people, because the log then cannot tell you who did what. And treat a service account, one that exists for a program rather than a person, as more dangerous than a human administrator: it usually has a fixed password, it never changes, and nobody is watching it. Authentication is also where most breaches begin, because a stolen password skips every other control. That is why multi factor authentication is the single change with the largest effect on an account you care about, and why a password manager that generates unique passwords matters more than a clever one you reuse.",
            "practice": "check whether your daily account is an administrator. If it is, create a second standard account and try using it for a day.",
            "knowledgeCheck": {
              "question": "what is the difference between authentication and authorisation?",
              "options": [],
              "answer": "authentication proves who you are; authorisation decides what you may do once that is settled.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "How software runs",
        "slug": "how-software-runs",
        "order": 3,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 30,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Programs, scripts and interpreters",
            "slug": "programs-scripts-and-interpreters",
            "order": 1,
            "objective": "tell the difference between compiled software and a script, and explain why it matters for security.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "run-3",
                  "prompt": "Type the one word for the program that reads a script and carries out its lines.",
                  "type": "short_answer",
                  "explanation": "Interpreter. PowerShell, bash, Python and Node are all interpreters.",
                  "label": "checked_by_site"
                },
                {
                  "id": "run-4",
                  "prompt": "In your own words: why should you read a script before you run it, and what does a compiled program force you to rely on instead? A complete answer says what a script is, and what you have to trust when you cannot read a program.",
                  "type": "long_answer",
                  "explanation": "A script is text an interpreter carries out line by line, so you can read it first. A compiled program cannot be read, so you rely on where it came from and who signed it.",
                  "label": "checked_by_site"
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
            },
            "body": "Some software is **compiled**: a build step turns human-readable source code into a file the processor runs directly. Some is **interpreted**: a program called an interpreter reads the source and executes it line by line. Python and JavaScript are usually interpreted; a C program is usually compiled.\n\nBoth kinds can be malicious, and the difference changes how you investigate. Compiled files often look opaque, so defenders rely on behaviour and signatures. Scripts are readable, so a script that does something unexpected is easy to spot once you open it, and easy to hide inside something that looks harmless.\n\nOne habit covers both: know what you are running before you run it. A file extension is a label, not a guarantee.\n\nThe extension is a claim, not a fact, and the claim matters because the operating system uses it to decide what runs the file. A document with macros is a program that runs when you open it, which is why macro-enabled office files are a favourite delivery method. An installer is the same problem in a friendlier shape: it runs with your rights, so it can do anything you could do, including reading every file you can read. That is the reason to download installers only from the vendor. A script also runs with the interpreter that is first on your PATH, which is why the same file can behave differently on two machines and why a downloaded script should be read before it is trusted. A compiled file can be inspected too, but you will need a tool rather than a text editor.",
            "practice": "find one file on your machine with a `.sh`, `.py` or `.js` extension, open it in a text editor, and read the first ten lines without running it.",
            "knowledgeCheck": {
              "question": "why is \"it is just a text file\" a weak reason to trust a script?",
              "options": [],
              "answer": "the interpreter will execute whatever the text says, so readable is not the same as safe.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Client, server and the request that starts everything",
            "slug": "client-server-and-the-request-that-starts-everything",
            "order": 2,
            "objective": "describe what happens between typing an address and seeing a page, in the right order.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "req-3",
                  "prompt": "Type the name for the three-digit number a server sends back to say how a request went.",
                  "type": "short_answer",
                  "explanation": "Status code. 200 means the request worked, 404 means the thing is not there, 500 means the server broke.",
                  "label": "checked_by_site"
                },
                {
                  "id": "req-4",
                  "prompt": "In your own words: describe what happens between typing an address and seeing the page, and why the order matters when something fails. A complete answer names at least two steps in the order they happen, and says what knowing which step failed lets you do.",
                  "type": "long_answer",
                  "explanation": "The name is turned into an address, a connection is opened to that address on a port, the request goes out, the response comes back and the browser draws it. Because the steps happen in that order, knowing which one failed rules out everything after it, so you check one thing instead of guessing.",
                  "label": "checked_by_site"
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
            },
            "body": "When you type an address, your browser is a **client** asking a **server** for something. The client sends a request that names what it wants. The server answers with a status code, some headers describing the answer, and usually a body: the page itself.\n\nThe order matters. The name has to be translated into an address, a connection has to be opened to that address on a specific port, the request goes out, the response comes back, and the browser decides what to render. Every step is a place where something can fail or be attacked, which is why Networking Fundamentals spends a module on each one.\n\nBefore the request there is a name lookup, and before the connection there is a port. A name is resolved to an address by DNS, the connection is made to a specific port on that address, and only then does the request go out. That order explains why a site can fail in three ways that look identical in a browser: the name did not resolve, the port did not answer, or the server answered with an error. Knowing which one happened is the difference between a five minute fix and an hour of guessing. Two smaller pieces complete the picture. Caching means your browser or a server in between may answer without asking the real server at all. Cookies are how the server remembers you between requests, because the request itself carries no memory of the last one. Both are worth understanding before you read a single log line, because logs are mostly requests.",
            "practice": "open your browser developer tools, load any page, and find the first request. Note the status code and one response header.",
            "knowledgeCheck": {
              "question": "what is the difference between a client and a server?",
              "options": [],
              "answer": "the client asks for something, the server answers; the same machine can be both in different conversations.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Working safely from day one",
        "slug": "working-safely-from-day-one",
        "order": 4,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 30,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "A safe place to practise",
            "slug": "a-safe-place-to-practise",
            "order": 1,
            "objective": "set up one place where breaking things is allowed, before touching anything else.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "safe-3",
                  "prompt": "Type the word for the software that runs a virtual machine.",
                  "type": "short_answer",
                  "explanation": "Hypervisor. It runs the virtual machine and hands it a share of the real hardware.",
                  "label": "checked_by_site"
                },
                {
                  "id": "safe-4",
                  "prompt": "In your own words: why is a snapshot not a backup? A complete answer says where a snapshot lives, what it protects against, and what a backup covers that a snapshot does not.",
                  "type": "long_answer",
                  "explanation": "A snapshot lives with the machine it belongs to, so it protects you from a bad command you want to undo. A backup is a copy kept somewhere else, so it also survives losing the machine itself: a stolen laptop, a failed disk, a spilled drink.",
                  "label": "checked_by_site"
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
            },
            "body": "You will run commands you have never run before. Some of them will be wrong. The fix is not confidence, it is separation: a place where a mistake costs nothing.\n\nThere are three practical options, in increasing cost. A **virtual machine** is a whole computer inside a file, run by software called a hypervisor; you can take a snapshot before an experiment and roll back to it afterwards. A **container** is a lighter package that runs one process with its own filesystem. A **spare machine or an old laptop** works and costs nothing but desk space.\n\nFor Release 1 you do not need any of these, because every exercise runs in your own account and changes nothing. Set one up anyway before Release 2, and take a snapshot while it is clean.\n\nA snapshot is not a backup, and the difference is worth holding onto. A snapshot lives with the machine it belongs to: it protects you from a bad command, not from a lost laptop, a stolen bag or a disk that fails. Keep the two ideas separate and both honest. A snapshot is for experiments you expect to undo. A backup is for the things you cannot recreate. If you have never restored from it, you have a hope, not a safety net. Two practical details: give the virtual machine its own disk space rather than sharing a folder you care about, and check that it boots after you restore a snapshot, not before. A snapshot you never tested is a promise, not a plan.",
            "practice": "check whether your computer supports virtualisation (it is usually a setting in the firmware). Note the answer; do not install anything yet.",
            "knowledgeCheck": {
              "question": "why is a snapshot taken *before* an experiment more useful than one taken after?",
              "options": [],
              "answer": "the point is to return to a known good state, which you can only capture before you change anything.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "The three things beginners break, and the habit that prevents all three",
            "slug": "the-three-things-beginners-break-and-the-habit-that-prevents-all-three",
            "order": 2,
            "objective": "name the three most common self-inflicted losses and apply one habit to each.",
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
                  "label": "checked_by_site"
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
                  "label": "checked_by_site"
                },
                {
                  "id": "break-3",
                  "prompt": "Type the command that prints the folder you are currently in.",
                  "type": "short_answer",
                  "explanation": "pwd, short for print working directory. Run it before any command that changes files.",
                  "label": "checked_by_site"
                },
                {
                  "id": "break-4",
                  "prompt": "In your own words: why is a backup you have never restored not yet a backup? A complete answer says what a restore proves, and what the three copies on two kinds of storage with one somewhere else actually protect against.",
                  "type": "long_answer",
                  "explanation": "A restore proves the copy is complete and can be opened, which is the only thing that makes it a backup rather than a hope. Three copies on two kinds of storage with one somewhere else protect against one device failing, and against losing the place the machine sits in, such as a theft or a fire.",
                  "label": "checked_by_site"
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
            },
            "body": "Beginners lose work in three ways: they delete something they meant to keep, they run a command in the wrong folder, and they lose access to their own account.\n\nThe habit that prevents all three is the same: **check the target, then act**. Before deleting, read the path. Before running a command that changes files, run `pwd` and look at where you are. Before changing a password or a permission, ask what happens if you get it wrong and whether you can undo it.\n\nBackups are the second half. A working backup means three copies, on two different kinds of storage, with one copy somewhere else (the 3-2-1 rule). A backup you have never restored is a hope, not a backup. Test one restore this week.\n\nThe recycle bin is a weak safety net. It gets emptied, many command line tools bypass it entirely, and on most servers it does not exist at all. Version history in a cloud drive is stronger, because it keeps older copies for a while even after a delete, but only for files that were actually syncing. Before you touch a folder that matters, know which of the two covers it, and if neither does, copy it somewhere else first. Then write the restore down. A short note with the date, what you restored, and whether it opened is the difference between a backup and a story about a backup. Do that once this week, on a file you would miss.",
            "practice": "pick one folder that matters, confirm it is backed up somewhere else, and restore one file from that backup.",
            "knowledgeCheck": {
              "question": "you have a backup on the same external drive as your main copy. What is missing?",
              "options": [],
              "answer": "a copy on a different medium or in a different place; one drive failure takes both.",
              "explanation": ""
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      }
    ],
    "isActive": true,
    "isPublished": true,
    "contentVersion": "1.0",
    "references": []
  },
  "linux-fundamentals": {
    "id": "",
    "title": "Linux Fundamentals",
    "slug": "linux-fundamentals",
    "description": "A Linux terminal without fear: paths, permissions, processes and logs, taught through commands that change nothing on a machine you care about.",
    "shortDescription": "A Linux terminal without fear: paths, permissions, processes and logs, taught through commands that change nothing on a machine you care about.",
    "category": "Beginner",
    "topic": "Linux Security",
    "difficulty": "beginner",
    "icon": "book-open",
    "color": "#22d3ee",
    "prerequisites": [],
    "learningOutcomes": [],
    "tags": [],
    "totalDuration": 200,
    "totalPoints": 200,
    "moduleCount": 4,
    "modules": [
      {
        "title": "The terminal without fear",
        "slug": "the-terminal-without-fear",
        "order": 1,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 60,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "What a shell is",
            "slug": "what-a-shell-is",
            "order": 1,
            "objective": "Read your own prompt and find the program that runs when you type a command.",
            "screens": {
              "objective": "Read your own prompt and find the program that runs when you type a command.",
              "tryIt": "Open a terminal on your Linux machine, or in WSL on Windows.\n\nRun these three, one line at a time:\n\necho $SHELL\ncommand -v ls\necho $PATH\n\nWrite three lines: the shell path you got, the full path of ls, and the first folder listed in your PATH. Do not read further until the three lines are written.",
              "explanation": "The window is a terminal. The program reading your text inside it is the shell, and on Ubuntu and Debian that is bash.\n\nThe shell does not contain most of the commands you type. It splits your line into a command and its arguments, then searches the folders listed in PATH for a program with that name. `command -v ls` printed `/usr/bin/ls` because that is the file that runs. If no folder holds it you get `command not found`, which means the program is not installed or not on your PATH. It does not mean the machine is broken.\n\nA few commands are built into the shell itself. `cd` is one, and there is no `/usr/bin/cd`, because a separate program cannot change the folder of the shell that started it.\n\nRead the prompt before you type. `$` at the end means a normal account; `#` means root, which can overwrite the system. Case matters: `LS` and `ls` are different words.",
              "questions": [
                {
                  "id": "shell-1",
                  "prompt": "`command -v ls` prints `/usr/bin/ls`. What does that tell you?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "ls is built into the shell"
                    },
                    {
                      "id": "b",
                      "text": "the shell will run the file /usr/bin/ls when you type ls"
                    },
                    {
                      "id": "c",
                      "text": "ls is installed in the folder you are standing in"
                    },
                    {
                      "id": "d",
                      "text": "you must type the full path every time"
                    }
                  ],
                  "explanation": "command -v prints the file the shell would run. It searched PATH, found /usr/bin/ls, and will run that file.",
                  "label": "checked_by_site"
                },
                {
                  "id": "shell-2",
                  "prompt": "Type the name of the variable the shell searches to find the program for a command. The name only, without the dollar sign.",
                  "type": "short_answer",
                  "explanation": "PATH is the list of folders the shell searches, in order, when you type a command name.",
                  "label": "checked_by_site"
                },
                {
                  "id": "shell-3",
                  "prompt": "In your own words: why is `cd` not a file in /usr/bin like `ls`, and what does a prompt ending in # tell you? A complete answer covers both.",
                  "type": "long_answer",
                  "explanation": "cd is built into the shell because a separate program cannot change the folder of the shell that started it. A # prompt means you are running as root, where a single wrong path can damage the system.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Pick three commands you will actually use: `ls`, `grep`, and one more of your choice.\n\nFor each, run `command -v NAME` and write one line: the command, and the full path it printed. If it printed nothing, run `type NAME` and write `builtin` if that says so.\n\nThen run `echo $PATH` and write one more line naming a folder from that list that owns several of your commands.\n\nDo not install anything.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines. Three name a command with the full path your own machine printed, not a path copied from this lesson. The fourth names a real folder from your own PATH. \"Not installed\" is an honest answer only if you ran the command and saw that.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating the terminal and the shell as the same thing.",
                  "why": "The window is only the frame. The shell inside it decides what your line means, and different shells read some lines differently.",
                  "consequence": "A command that worked in a tutorial fails in your window, and you blame the command.",
                  "avoid": "Run `echo $SHELL` before following a tutorial and compare it with the shell the tutorial used."
                },
                {
                  "mistake": "Typing at a # prompt without noticing it.",
                  "why": "The prompt character is the only warning that every word you type will run as root.",
                  "consequence": "One mistyped path rewrites or deletes system files that your normal account could not touch.",
                  "avoid": "Read the last character of the prompt before pressing enter, and type `exit` when the root task is done."
                },
                {
                  "mistake": "Assuming a command exists because a tutorial used it.",
                  "why": "The shell can only run a program that is installed and listed in PATH.",
                  "consequence": "You get `command not found` and conclude the machine is broken, or you install something you did not need.",
                  "avoid": "Run `command -v NAME` first. No output means it is not installed or not on your PATH."
                }
              ],
              "nextStep": "Next lesson: Absolute and relative paths. You will turn a short path into the one place it points, before you run anything that changes files.\n\nBefore you move on, submit the four lines from the independent task."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Absolute and relative paths",
            "slug": "absolute-and-relative-paths",
            "order": 2,
            "objective": "Turn any path into the one place it points, before a command touches a file.",
            "screens": {
              "objective": "Turn any path into the one place it points, before a command touches a file.",
              "tryIt": "In a terminal:\n\npwd\ncd ..\npwd\ncd -\npwd\ncd\npwd\n\nWrite three lines: where you started, where `cd ..` put you, and where `cd -` put you. Then one more line: where did `cd` with no argument take you?",
              "explanation": "A path is read left to right from a starting point. An absolute path starts at `/` and names the same place from anywhere. A relative path starts wherever you are now, which is why the same short path can mean two different files in two different folders.\n\n`.` is here, `..` is one folder up, and `~` is your home folder. `cd -` returns to the folder you came from. At `/`, `..` has nowhere to go, so it stays at `/`.\n\nA path with a space needs quoting, because the shell splits the line on spaces before it treats anything as a path: `cd \"my notes\"` is one folder, `cd my notes` is two arguments and an error.\n\n`~` expands only when the shell sees it unquoted. Inside quotes it is a literal tilde, and that path will not exist.\n\nThis is a safety habit, not tidiness. Almost every story about deleting the wrong thing starts with a relative path nobody read, run from a folder the person had forgotten.",
              "questions": [
                {
                  "id": "path-1",
                  "prompt": "You are in /srv/app/logs. You run: cd ../../etc. Where are you now?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "/srv/etc"
                    },
                    {
                      "id": "b",
                      "text": "/etc"
                    },
                    {
                      "id": "c",
                      "text": "/srv/app/etc"
                    },
                    {
                      "id": "d",
                      "text": "/srv/app/logs/etc"
                    }
                  ],
                  "explanation": "Two steps up from logs: app, then srv. From /srv you enter etc, so the answer is /srv/etc, not /etc.",
                  "label": "checked_by_site"
                },
                {
                  "id": "path-2",
                  "prompt": "Type the two characters that mean one folder up.",
                  "type": "short_answer",
                  "explanation": "Two dots, no space. One dot means the folder you are in.",
                  "label": "checked_by_site"
                },
                {
                  "id": "path-3",
                  "prompt": "Why can the same relative path point at two different files on the same machine? A complete answer says what the path depends on and how you check before you act.",
                  "type": "long_answer",
                  "explanation": "A relative path is resolved against the folder you are standing in, so the same short path means different files in different folders. pwd tells you where you are, and reading the path before you run the command is the check.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Make a folder in your home and a file inside it with exactly this content:\n\nrelative paths start where you are\n\nUse an absolute path in the command that creates it:\n\nmkdir -p ~/zdg-linux\nprintf 'relative paths start where you are' > /home/YOURNAME/zdg-linux/paths.txt\nsha256sum ~/zdg-linux/paths.txt\n\nReplace YOURNAME with the name `whoami` prints. Then `cd` into that folder and read the file back with `cat` using only a relative path.\n\nSubmit the hash your terminal printed.",
              "evidence": {
                "required": true,
                "kind": "computed_value",
                "rubric": "The hash your terminal printed for paths.txt, copied whole. The server recomputes the SHA-256 of the same text, so a match proves the file exists with exactly that content. The hash does not prove where the file is; that is what reading it back with a relative path is for.",
                "label": "checked_by_site"
              },
              "mistakes": [
                {
                  "mistake": "Reading a relative path as an absolute one.",
                  "why": "A relative path is resolved against the folder you are standing in, not the folder you were thinking about.",
                  "consequence": "The command acts on a different file, or on nothing, and you cannot see why from the output.",
                  "avoid": "Run `pwd` first, then read the last two folders of the path out loud before pressing enter."
                },
                {
                  "mistake": "Leaving a path with a space unquoted.",
                  "why": "The shell splits the line on spaces before the path exists as a value.",
                  "consequence": "The command receives two arguments and acts on the wrong name, or fails with a confusing message.",
                  "avoid": "Quote it: `cd \"my notes\"`, and check with `ls` that the name really has a space."
                },
                {
                  "mistake": "Expecting ~ to expand inside quotes.",
                  "why": "Only the unquoted shell expands ~. Inside quotes it is a literal character.",
                  "consequence": "A script looks for a folder literally named ~ and finds nothing, and the error names a path you never typed.",
                  "avoid": "Leave ~ unquoted, or write `$HOME`, which expands in both places."
                }
              ],
              "nextStep": "Next lesson: Reading an error instead of ignoring it. You will read the line a failing command prints and say which part is the reason.\n\nBefore you move on, submit the hash from the independent task."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Reading an error instead of ignoring it",
            "slug": "reading-an-error-instead-of-ignoring-it",
            "order": 3,
            "objective": "Read a failing command's output and name the file, the reason, and the next thing to run.",
            "screens": {
              "objective": "Read a failing command's output and name the file, the reason, and the next thing to run.",
              "tryIt": "Run these three in your home folder. Each fails on purpose and changes nothing:\n\nls /definitely-not-here\ncat /etc/shadow\ntouch /usr/bin/zdg-test\n\nWrite the exact line each one printed, word for word. Do not read further until you have all three.",
              "explanation": "A failing command usually says three things in one line: the program that failed, the thing it was working on, and the reason. `cat: /etc/shadow: Permission denied` has that shape.\n\nRead the reason before the target. `No such file or directory` means the path is wrong or the file is gone. `Permission denied` means the path exists and your account may not read it. `command not found` means the shell never found a program with that name, so no file was touched. The three need different next steps, and only one of them might involve root.\n\nEvery command also returns an exit status: 0 for success, non-zero for failure. `echo $?` prints the status of the last command, which is how a script decides whether to continue. A command that prints an error and still returns 0 will be treated as success.\n\nThe error is the machine's account of what happened. Your guess about why it happened is not evidence.",
              "questions": [
                {
                  "id": "err-1",
                  "prompt": "`cat: /etc/shadow: Permission denied`. Which part is the reason?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "cat"
                    },
                    {
                      "id": "b",
                      "text": "/etc/shadow"
                    },
                    {
                      "id": "c",
                      "text": "Permission denied"
                    },
                    {
                      "id": "d",
                      "text": "the whole line"
                    }
                  ],
                  "explanation": "cat is the program, /etc/shadow is the target, and Permission denied is the reason. The reason decides your next step.",
                  "label": "checked_by_site"
                },
                {
                  "id": "err-2",
                  "prompt": "Type the command that prints the exit status of the last command.",
                  "type": "short_answer",
                  "explanation": "echo $? prints the number: 0 for success, anything else for failure.",
                  "label": "checked_by_site"
                },
                {
                  "id": "err-3",
                  "prompt": "What is the difference between `No such file or directory` and `Permission denied`, and what do you check first in each case?",
                  "type": "long_answer",
                  "explanation": "No such file or directory means the path does not exist, so you check the path with pwd and ls. Permission denied means the file exists and your account may not read it, so you check the owner and the permission string before considering root.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Cause three different failures in your own home folder, one at a time:\n\nls ./nope\ntouch ./zdg-locked && chmod 000 ./zdg-locked && cat ./zdg-locked\nzdg-not-a-command\n\nAfter each, run `echo $?` and write the number. Then restore the file with `chmod 600 ./zdg-locked`.\n\nWrite the three error lines word for word and the three numbers.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Three error lines copied word for word, each with its exit status. The three numbers must be non-zero. The third line should say the command was not found. A line retyped from memory rather than copied does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Reading only the last line of a long error.",
                  "why": "The useful line is often the first, because it names the program and the target.",
                  "consequence": "You fix the symptom printed at the bottom and the command fails again for the real reason.",
                  "avoid": "Read the first line, then the last, then the exit status."
                },
                {
                  "mistake": "Answering Permission denied with sudo.",
                  "why": "Permission denied tells you who you are, not that the command is wrong.",
                  "consequence": "You run an unfamiliar command with root's power and skip the reason it was blocked.",
                  "avoid": "Read the permission string with `ls -l` first, then decide whether root is really needed."
                },
                {
                  "mistake": "Ignoring exit status in a script.",
                  "why": "The shell continues to the next line after a failed command unless you stop it.",
                  "consequence": "A script reports success after a step that failed, and the fault surfaces later, further from its cause.",
                  "avoid": "Check `$?`, or chain the next step with `&&` so it runs only after a success."
                }
              ],
              "nextStep": "Next lesson: Listing files with detail. You will read a long listing column by column instead of scanning file names.\n\nBefore you move on, submit the three error lines and their exit statuses."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Files and permissions",
        "slug": "files-and-permissions",
        "order": 2,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 60,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Listing files with detail",
            "slug": "listing-files-with-detail",
            "order": 1,
            "objective": "Read a long listing column by column and pick the flag that answers your question.",
            "screens": {
              "objective": "Read a long listing column by column and pick the flag that answers your question.",
              "tryIt": "In your home folder:\n\nls -l | head -5\nls -lh | head -5\nls -lt | head -5\n\nWrite the columns of the first row of `ls -l` in your own words, left to right. Then write which file in your home was changed most recently, and how you know.",
              "explanation": "`ls` alone gives names. `ls -l` gives one row per entry: type and permissions, link count, owner, group, size in bytes, modification time, name.\n\nRead left to right and the row answers questions a name cannot. The first character is the type: `-` file, `d` folder, `l` symbolic link. The next nine characters are permissions, three groups of three. Then the number of hard links, which you can ignore until you need it. Then the owner, then the group, then the size, then the time it was last changed, then the name.\n\nFlags combine and stay short. `-a` adds the dot files that are hidden by default, which is where your shell keeps its own settings. `-h` prints sizes as K, M and G instead of raw bytes. `-t` sorts by modification time, newest first, which answers \"what did I just change\". `-r` reverses the order.\n\nOne trap: `ls -l` on a folder lists what is inside it. To see the folder's own row, use `ls -ld`.",
              "questions": [
                {
                  "id": "ls-1",
                  "prompt": "The first character of a row is `d`. What is that entry?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "a directory"
                    },
                    {
                      "id": "b",
                      "text": "a deleted file"
                    },
                    {
                      "id": "c",
                      "text": "a device"
                    },
                    {
                      "id": "d",
                      "text": "a hidden file"
                    }
                  ],
                  "explanation": "d means directory. A dash means a regular file, l a symbolic link, and b or c a device.",
                  "label": "checked_by_site"
                },
                {
                  "id": "ls-2",
                  "prompt": "Which single flag makes `ls` show the hidden dot files?",
                  "type": "short_answer",
                  "explanation": "-a adds entries that start with a dot, which ls hides by default.",
                  "label": "checked_by_site"
                },
                {
                  "id": "ls-3",
                  "prompt": "Which column tells you who owns a file, which tells you its size, and why does `ls -l` on a folder not show the folder's own size?",
                  "type": "long_answer",
                  "explanation": "The owner comes after the link count, and the size follows the group, in bytes unless -h is used. ls -l on a folder lists the entries inside it, so the folder's own row needs ls -ld.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "In your home folder, pick three files and write one line for each, taken from `ls -l`:\n\nname, owner, group, size in bytes, modification time.\n\nThen answer two more lines: which of the three changed most recently, and which is the largest? Use the flags, not your memory.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Three lines with five real values each, taken from your own listing, and two answers that agree with those values. A guessed size or a line copied from this lesson does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Reading the size column as something else.",
                  "why": "After the group comes the size in bytes. The readable size only appears with -h.",
                  "consequence": "You judge a file by the wrong number, or compare a byte count with a megabyte figure.",
                  "avoid": "Use `ls -lh` when size matters, and read the unit letter."
                },
                {
                  "mistake": "Using `ls -l` on a folder to judge the folder.",
                  "why": "That command lists the contents. The folder's own row needs -d.",
                  "consequence": "You read the size of one entry inside and believe it is the folder.",
                  "avoid": "`ls -ld FOLDER` shows the folder itself."
                },
                {
                  "mistake": "Sorting by name and calling it the newest.",
                  "why": "Default order is alphabetical, not by time.",
                  "consequence": "You open the wrong file when you go looking for the change you just made.",
                  "avoid": "`ls -lt` sorts newest first; `ls -lt | head -5` shows the last five changes."
                }
              ],
              "nextStep": "Next lesson: Reading rwx. You will decode the nine permission characters into what three sets of accounts may do.\n\nBefore you move on, submit the three lines and the two answers."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Reading rwx",
            "slug": "reading-rwx",
            "order": 2,
            "objective": "Decode a nine-character permission string into what the owner, the group and everyone else may do.",
            "screens": {
              "objective": "Decode a nine-character permission string into what the owner, the group and everyone else may do.",
              "tryIt": "Create one file you own and read it twice:\n\ntouch ~/zdg-perm.txt\nls -l ~/zdg-perm.txt\nchmod 640 ~/zdg-perm.txt\nls -l ~/zdg-perm.txt\n\nWrite the nine characters you saw each time, and one line on what changed between them.",
              "explanation": "The nine characters are three sets of three: what the owner may do, what the group may do, and what everyone else may do. In each set, `r` reads, `w` writes, `x` executes, and `-` means that permission is not given. The order never changes: rwx, every time.\n\nA number is the same thing in octal. Read is 4, write is 2, execute is 1, added together: 7 is rwx, 6 is rw-, 4 is r--, 0 is ---. So 640 is rw- for the owner, r-- for the group, and nothing for everyone else.\n\nOn a file, `w` means the contents can change. On a folder the meaning shifts: `r` lists the names, `w` creates and deletes entries inside it, and `x` lets you enter it and reach the files within. A folder with `r` but no `x` shows you names you cannot open.\n\nNew files usually start at 644 and new folders at 755, because the default mask removes write for group and other. The owner is set when the file is created.",
              "questions": [
                {
                  "id": "rwx-1",
                  "prompt": "A file shows `-rw-r-----`. What may the group do?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "read only"
                    },
                    {
                      "id": "b",
                      "text": "read and write"
                    },
                    {
                      "id": "c",
                      "text": "nothing"
                    },
                    {
                      "id": "d",
                      "text": "execute"
                    }
                  ],
                  "explanation": "The second set is r--, so the group may read and nothing more.",
                  "label": "checked_by_site"
                },
                {
                  "id": "rwx-2",
                  "prompt": "Type the three-digit number that gives the owner read and write and nobody else anything.",
                  "type": "short_answer",
                  "explanation": "Read 4 plus write 2 is 6 for the owner, and 0 for group and other: 600.",
                  "label": "checked_by_site"
                },
                {
                  "id": "rwx-3",
                  "prompt": "What does `w` allow on a folder, and why is that different from `w` on a file? A complete answer covers both.",
                  "type": "long_answer",
                  "explanation": "On a folder, w creates and deletes entries inside it. On a file, w changes its contents. Folder write does not let you edit a file you cannot write yourself, but it does let you remove or replace it.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Pick three files in your home folder. For each, write one line with the permission string from `ls -l`, the same permissions as a three-digit number, and one sentence naming who may change it.\n\nThen create one new file with `touch`, set it to 604, and write what `ls -l` shows for it.\n\nDo not change any file you did not create.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Three lines, each with the real string and the matching number, and a sentence that agrees with them. The 604 line shows rw----r--. Numbers that do not match their strings do not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Reading the three sets right to left.",
                  "why": "The order is fixed: owner, group, other, always.",
                  "consequence": "You grant or deny the wrong set of accounts, and the string looks correct at a glance.",
                  "avoid": "Count three characters at a time from the left and name each set out loud."
                },
                {
                  "mistake": "Thinking folder write lets you edit the files inside.",
                  "why": "Folder write controls the entries, not their contents.",
                  "consequence": "A folder anyone can write to lets anyone replace your file with one of theirs.",
                  "avoid": "Read both rows: the folder's permissions and the file's."
                },
                {
                  "mistake": "Using 777 to make a permission error go away.",
                  "why": "777 gives every account on the machine write access.",
                  "consequence": "The next program that reads that file runs whatever the last writer put there.",
                  "avoid": "Fix the owner or the group, then grant the smallest set that works."
                }
              ],
              "nextStep": "Next lesson: Owners, groups, and why 777 is a finding. You will find a world-writable entry on your own machine and judge whether it belongs there.\n\nBefore you move on, submit the three lines and the 604 result."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Owners, groups, and why 777 is a finding",
            "slug": "owners-groups-and-why-777-is-a-finding",
            "order": 3,
            "objective": "Find a world-writable entry on your machine and say whether it belongs there.",
            "screens": {
              "objective": "Find a world-writable entry on your machine and say whether it belongs there.",
              "tryIt": "Two reads, nothing changed:\n\nls -ld /tmp\nls -l /tmp | head -10\n\nWrite the permission string of /tmp itself, and one line on what the last character of that string is. Then find one row inside /tmp whose permissions you did not expect.",
              "explanation": "Every file has one owner and one group, and the permission string describes those two plus everyone else. Changing the owner is a privilege decision, so `chown` usually needs root.\n\n`777` means every account may read, write and execute. On a file in a system folder that is a finding, not a fix: the next program that reads it runs whatever the last writer put there. On a folder it is worse, because anyone may create or delete entries, including replacing a program with their own.\n\n`/tmp` is world-writable on purpose, because every program needs somewhere to put temporary files. It is made safe by the sticky bit, which shows as `t` in place of the last `x`, as in `drwxrwxrwt`. With the sticky bit set you may delete only your own files, even though everyone may write there.\n\nThat one character is the difference between a shared workspace and a shared liability. When you find 777 somewhere it was not intended, the fix is ownership or a group, never a wider permission.",
              "questions": [
                {
                  "id": "own-1",
                  "prompt": "What does the trailing `t` on `/tmp` change?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "only owners may delete their own files there"
                    },
                    {
                      "id": "b",
                      "text": "nobody may write there"
                    },
                    {
                      "id": "c",
                      "text": "files there are deleted automatically"
                    },
                    {
                      "id": "d",
                      "text": "the folder becomes read-only"
                    }
                  ],
                  "explanation": "The sticky bit restricts deletion to the file's owner. Everyone may still create files there.",
                  "label": "checked_by_site"
                },
                {
                  "id": "own-2",
                  "prompt": "Type the three-digit permission that gives every account full control.",
                  "type": "short_answer",
                  "explanation": "7 is rwx, and three of them means owner, group and other all have it: 777.",
                  "label": "checked_by_site"
                },
                {
                  "id": "own-3",
                  "prompt": "Why is `chmod 777` a bad answer to Permission denied? A complete answer says what it grants and who ends up trusting the file.",
                  "type": "long_answer",
                  "explanation": "It gives every account write access, so any user or any compromised program can change the file. The next program that reads it trusts what the last writer put there. The fix is ownership or a group, with the smallest permission that works.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Find the world-writable entries in your own home folder:\n\nfind ~ -perm -o+w 2>/dev/null | head -10\n\nPick one. Write four lines: its path, its permission string from `ls -ld`, its owner, and whether it is a file or a folder. Then one more line: should it be writable by everyone, and why?\n\nDo not change any permission in this task.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with values from your own machine, and a judgement that gives a reason. An empty result is honest only if you ran the command and saw nothing; say so, then run the same search on /tmp instead.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Fixing Permission denied with 777.",
                  "why": "It trades a small inconvenience for write access by every account.",
                  "consequence": "Anything running as any user can change the file, and the next reader trusts it.",
                  "avoid": "Check the owner and the group, then grant only what the task needs."
                },
                {
                  "mistake": "Assuming a world-writable file is harmless because it is only a config file.",
                  "why": "Configuration is read by programs that run with your privileges, or higher.",
                  "consequence": "A replaced config file changes what a trusted program does the next time it starts.",
                  "avoid": "Treat any unexpected world-writable file as a finding until you can name why it needs to be."
                },
                {
                  "mistake": "Forgetting that a folder's write permission is about its entries.",
                  "why": "Folder write lets someone delete or replace files inside it, whatever those files' own permissions say.",
                  "consequence": "A file you own disappears from a folder someone else can write to.",
                  "avoid": "Check the permissions of the folder a file lives in, not only the file."
                }
              ],
              "nextStep": "Next lesson: What a process is. You will read a process list and say what a PID, a parent and an owner tell you.\n\nBefore you move on, submit the four lines and the judgement."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Processes and services",
        "slug": "processes-and-services",
        "order": 3,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "What a process is",
            "slug": "what-a-process-is",
            "order": 1,
            "objective": "Read a process list and say what a PID, a parent and an owner tell you about a running program.",
            "screens": {
              "objective": "Read a process list and say what a PID, a parent and an owner tell you about a running program.",
              "tryIt": "In a terminal:\n\nps -eo pid,ppid,user,comm | head -15\nps -o pid,ppid,comm -p $$\n\nWrite three lines about one process you recognise: its name, its PID, and its parent's PID. Then one more line on what the second command said about your own shell.",
              "explanation": "A program on disk is a file. When it runs, the kernel loads it into memory and starts executing it, and that running copy is a process. One program can produce many processes: a browser with twelve tabs is a long list of them.\n\nEach process has a number, the PID, unique while it runs. It has a parent, whose PID is the PPID, and an owner, the account that started it. Your shell is the parent of everything you start from it, which is why closing the terminal can end the programs you started there.\n\n`kill` sends a signal, and the default is TERM: a request to exit, which the process can handle and clean up after. `kill -9` sends KILL, which cannot be caught or ignored, so temporary files and half-written output stay behind. A process that ignores TERM is usually stuck, and that is when KILL is the honest choice.\n\nClosing a window is not stopping a program. Services started at boot have no window at all.",
              "questions": [
                {
                  "id": "proc-1",
                  "prompt": "What does a process's PPID tell you?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the account that owns it"
                    },
                    {
                      "id": "b",
                      "text": "the process that started it"
                    },
                    {
                      "id": "c",
                      "text": "how much memory it uses"
                    },
                    {
                      "id": "d",
                      "text": "how long it has been running"
                    }
                  ],
                  "explanation": "PPID is the parent's PID: the process that started this one.",
                  "label": "checked_by_site"
                },
                {
                  "id": "proc-2",
                  "prompt": "Type the signal name `kill` sends when you do not name one.",
                  "type": "short_answer",
                  "explanation": "The default is TERM, signal 15: a request to stop and clean up.",
                  "label": "checked_by_site"
                },
                {
                  "id": "proc-3",
                  "prompt": "Why send TERM before KILL? A complete answer says what each signal does and what the process loses with KILL.",
                  "type": "long_answer",
                  "explanation": "TERM asks the process to exit and lets it close files and remove temporary ones. KILL cannot be caught, so the process cannot clean up and leaves state behind. KILL is for a process that ignored TERM.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Start something harmless that you control:\n\nsleep 600 &\nps -o pid,comm -C sleep\necho $!\nkill %1\nps -o pid,comm -C sleep\n\nWrite four lines: the PID, what `echo $!` printed, whether the process was still listed after kill, and what the last `ps` printed. If `-C` prints nothing on your system, use `ps aux | grep sleep` instead and say which you used.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with values from your own machine. The PID and the `$!` value should match. The last line should show nothing, which is the point: TERM worked and no process was left.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Believing a closed window stopped the program.",
                  "why": "A window is a view. Services and background processes keep running without one.",
                  "consequence": "You start a second copy while the first still holds the port or the file.",
                  "avoid": "Check the process list for the name, not the window."
                },
                {
                  "mistake": "Reaching for kill -9 first.",
                  "why": "KILL cannot be caught, so the process cannot clean up after itself.",
                  "consequence": "Temporary files, locks and half-written data stay behind, and the next start fails for a new reason.",
                  "avoid": "Send TERM, wait a few seconds, check the list, then use KILL."
                },
                {
                  "mistake": "Killing by name without checking which process you matched.",
                  "why": "A name can match more than one process, including one you did not start.",
                  "consequence": "You end the wrong program, sometimes a system service.",
                  "avoid": "Read the PID and the owner in the list first, then kill that PID."
                }
              ],
              "nextStep": "Next lesson: Matching a listening port to a process. You will go from a port number to the process and account that opened it.\n\nBefore you move on, submit the four lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Matching a listening port to a process",
            "slug": "matching-a-listening-port-to-a-process",
            "order": 2,
            "objective": "Go from a listening port number to the process and account that opened it.",
            "screens": {
              "objective": "Go from a listening port number to the process and account that opened it.",
              "tryIt": "In a terminal:\n\nss -ltn\nss -ltnp 2>/dev/null | head\n\nWrite one listening port you see, the address it is bound to, and the process name if your output shows one. If the process column is empty, say so: reading other accounts' processes needs root.",
              "explanation": "A port is a number that names one endpoint on a machine, so several services can share one address. A listening socket is a program waiting for a connection on a port. `ss -l` lists those, and `-t` narrows the list to TCP.\n\nThe address in the same row matters as much as the number. `127.0.0.1:5432` means only this machine can connect. `0.0.0.0:22` or `[::]:22` means every interface, so another machine can reach it if a firewall allows. Some builds print `*:22` for the same thing. One service is a different risk depending on where it is bound.\n\nTo turn a port into a process, add `-p`, which needs root to see processes you do not own: `sudo ss -ltnp`. `lsof -i :PORT` answers the same question on many systems.\n\nA listening port is not a vulnerability by itself. It is a fact, and what you do with it starts with naming the process and the account behind it.",
              "questions": [
                {
                  "id": "port-1",
                  "prompt": "One service is bound to 127.0.0.1:5432 and another to 0.0.0.0:22. Which can another machine reach?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "both"
                    },
                    {
                      "id": "b",
                      "text": "only the 0.0.0.0 one"
                    },
                    {
                      "id": "c",
                      "text": "only the 127.0.0.1 one"
                    },
                    {
                      "id": "d",
                      "text": "neither"
                    }
                  ],
                  "explanation": "127.0.0.1 is loopback, reachable only from this machine. 0.0.0.0 means every interface.",
                  "label": "checked_by_site"
                },
                {
                  "id": "port-2",
                  "prompt": "Which port does SSH listen on by default? Type the number.",
                  "type": "short_answer",
                  "explanation": "SSH listens on TCP 22 unless the server's configuration says otherwise.",
                  "label": "checked_by_site"
                },
                {
                  "id": "port-3",
                  "prompt": "You find a listening port you do not recognise. What three things do you establish before you decide anything?",
                  "type": "long_answer",
                  "explanation": "Which process owns the port, from ss -ltnp or lsof. Which address it is bound to, because 0.0.0.0 is reachable from the network and 127.0.0.1 is not. Which account runs it, and whether you expected it to be running at all.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "List the listening TCP ports on your machine:\n\nss -ltn\n\nPick one, then find its process and owner with `sudo ss -ltnp` or `lsof -i :PORT`.\n\nWrite four lines: the port, the bind address, the process name, and the account that runs it. Then one more line: should this port be reachable from another machine, and why?",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with real values, and a judgement with a reason. If sudo was refused, say so and give the port and the address only; that is honest, and it does not count as the process line.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating every listening port as a hole.",
                  "why": "A port is an endpoint. Whether it is a problem depends on the process, the account and the bind address.",
                  "consequence": "Time is spent closing services the machine needs, and the real exposure is missed.",
                  "avoid": "Name the process and the address first, then judge."
                },
                {
                  "mistake": "Reading 0.0.0.0 as this machine only.",
                  "why": "0.0.0.0 means every interface, not loopback.",
                  "consequence": "A service you believed was local answers the network.",
                  "avoid": "Bind local services to 127.0.0.1, and read the address column rather than the port number."
                },
                {
                  "mistake": "Killing the process to free the port.",
                  "why": "The port is held by a program that something else may depend on.",
                  "consequence": "A service stops and its data can be left half-written.",
                  "avoid": "Find out what the process is and who started it before you touch it."
                }
              ],
              "nextStep": "Next lesson: Where logs live and how to read the end of one. You will find the log that answers a question about a service.\n\nBefore you move on, submit the four lines and the judgement."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Logs and text",
        "slug": "logs-and-text",
        "order": 4,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Where logs live and how to read the end of one",
            "slug": "where-logs-live-and-how-to-read-the-end-of-one",
            "order": 1,
            "objective": "Find the log that would answer a question, and read its newest lines without opening the whole file.",
            "screens": {
              "objective": "Find the log that would answer a question, and read its newest lines without opening the whole file.",
              "tryIt": "In a terminal:\n\nls -l /var/log | head -15\ntail -n 5 /var/log/syslog 2>/dev/null || journalctl -n 5 --no-pager\n\nWrite the last line you saw, and one line on the format of its timestamp. If the first of those two printed nothing, write which one worked instead.",
              "explanation": "Logs are text that programs write as they run. On Debian and Ubuntu most land in `/var/log`: `syslog` holds general system messages when rsyslog is installed, `auth.log` holds sign-in attempts, and a program's own file is usually named after it. Where rsyslog is not installed, `journalctl` reads the same messages from the journal.\n\nThe newest line is at the end, so read the end. `tail -n 50 FILE` prints the last fifty, and `tail -f FILE` follows the file as it grows. `cat` prints the whole thing, which is how a terminal fills with text you then cannot find anything in.\n\n`journalctl -u SERVICE -n 50` shows one service's recent messages, and `--since \"10:00\"` narrows the time.\n\nLogs rotate. When a file reaches its size limit it is renamed with a number and a new one starts, so yesterday's entry can sit in `syslog.1` or `syslog.2.gz`. A log that begins today is normal.\n\nTreat log contents as private: they carry usernames, addresses and file paths.",
              "questions": [
                {
                  "id": "log-1",
                  "prompt": "Why read a log with tail instead of cat?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "tail is faster to type"
                    },
                    {
                      "id": "b",
                      "text": "cat prints the whole file and buries the newest lines"
                    },
                    {
                      "id": "c",
                      "text": "cat cannot read log files"
                    },
                    {
                      "id": "d",
                      "text": "tail decrypts the file"
                    }
                  ],
                  "explanation": "Both read the file. tail prints only the end, which is where the newest entries are.",
                  "label": "checked_by_site"
                },
                {
                  "id": "log-2",
                  "prompt": "Type the command that keeps printing a file as new lines are added to it.",
                  "type": "short_answer",
                  "explanation": "tail -f follows the file and prints each new line as it is written.",
                  "label": "checked_by_site"
                },
                {
                  "id": "log-3",
                  "prompt": "A service stopped at 10:04. What do you read, in what order, and why might the entry not be in the file you opened first?",
                  "type": "long_answer",
                  "explanation": "The service's own log, or journalctl -u for that service, around 10:04. Read the lines just before the failure as well as the failure line, because the cause is usually above it. Rotation can have moved older entries into a rotated file, so the entry may be one file away.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Open one log on your machine and answer four lines:\n\n1. its path, or the journalctl command you used,\n2. the timestamp of its newest line,\n3. one line that appears more than once,\n4. the program that wrote that line, named from the line itself.\n\nRead only. Do not delete or edit any log.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with values from your own machine. Line three must be a line you actually saw twice. A path you did not open does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Reading the beginning of the log.",
                  "why": "Logs are appended, so the oldest entries come first.",
                  "consequence": "You read an incident from last week and miss the one from ten minutes ago.",
                  "avoid": "`tail -n 50`, or `journalctl -n 50`."
                },
                {
                  "mistake": "Assuming the story ends where the file ends.",
                  "why": "Rotation moves older entries into .1 and .gz files.",
                  "consequence": "You conclude that nothing happened when the evidence is one file away.",
                  "avoid": "List `/var/log` and read the rotated file too."
                },
                {
                  "mistake": "Deleting a log to free space or hide a mistake.",
                  "why": "The log is the only record of what happened, and someone else may need it.",
                  "consequence": "The cause of the next failure is gone, and the deletion itself looks like concealment.",
                  "avoid": "Rotate or archive it. Never delete a log to tidy up."
                }
              ],
              "nextStep": "Next lesson: Filtering with grep and counting what repeats. You will pull the lines you need out of a log and count how often each one happens.\n\nBefore you move on, submit the four lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Filtering with grep and counting what repeats",
            "slug": "filtering-with-grep-and-counting-what-repeats",
            "order": 2,
            "objective": "Pull the lines you need out of a log, and count repeats instead of reading the whole file.",
            "screens": {
              "objective": "Pull the lines you need out of a log, and count repeats instead of reading the whole file.",
              "tryIt": "On any log you can read:\n\ngrep -c '' /var/log/syslog\ngrep -i 'error' /var/log/syslog | tail -5\ngrep -c -i 'error' /var/log/syslog\n\nWrite three things: the total line count, one error line, and how many error lines there were. If /var/log/syslog does not exist, run the same three against `journalctl --no-pager` and say so.",
              "explanation": "`grep` prints the lines that match, not the files. `-i` ignores case, `-c` counts the matching lines instead of printing them, `-n` adds line numbers, `-v` inverts the match, and `-r` searches a folder tree.\n\nMost real answers come from a pipe. `grep -i error FILE | sort | uniq -c | sort -rn` counts how often each distinct line appears, most frequent first. That turns a wall of text into a short list, and a short list is something you can reason about.\n\nPatterns are regular expressions, lightly: `.` matches one character, `*` repeats, `[]` matches a set. Quote the pattern, because the shell expands some of those characters before grep ever sees them.\n\nOne number needs care. Four hundred lines containing \"error\" is not four hundred incidents: one failure can write the same line on every retry. Count distinct messages, and read the times, before you call it a pattern.",
              "questions": [
                {
                  "id": "grep-1",
                  "prompt": "What does `grep -c` print?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the matching lines"
                    },
                    {
                      "id": "b",
                      "text": "the number of matching lines"
                    },
                    {
                      "id": "c",
                      "text": "the number of files searched"
                    },
                    {
                      "id": "d",
                      "text": "the exit status"
                    }
                  ],
                  "explanation": "-c counts the matching lines instead of printing them.",
                  "label": "checked_by_site"
                },
                {
                  "id": "grep-2",
                  "prompt": "Which option makes grep ignore case?",
                  "type": "short_answer",
                  "explanation": "-i matches regardless of upper or lower case.",
                  "label": "checked_by_site"
                },
                {
                  "id": "grep-3",
                  "prompt": "You count 412 lines containing error in one log. Why is that not 412 incidents, and what do you do instead?",
                  "type": "long_answer",
                  "explanation": "One incident writes many lines, and the same line repeats on every retry. Count distinct messages with sort and uniq, and read the times, so the number describes events rather than text.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Take one log you can read, then:\n\ngrep -i 'WORD' FILE | sort | uniq -c | sort -rn | head -5\n\nWrite four lines: the word you searched, the total count, the three most frequent distinct matching lines with their counts, and one sentence on what one of them means in your own words.\n\nRead only.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with real output from your machine. The counts must match the lines shown. The last sentence must explain one message in your own words rather than repeating it.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Counting matches and calling them incidents.",
                  "why": "Retries and repeated lines inflate the number.",
                  "consequence": "A single failing job looks like an attack or an outage.",
                  "avoid": "Count distinct messages with `sort | uniq -c`, and read the times."
                },
                {
                  "mistake": "Leaving the pattern unquoted.",
                  "why": "The shell expands `*` and `?` before grep sees them.",
                  "consequence": "grep searches the wrong pattern, or the shell matches file names instead.",
                  "avoid": "Quote the pattern: `grep -i 'fail.*auth' FILE`."
                },
                {
                  "mistake": "Searching one file and concluding the machine is clean.",
                  "why": "Each program writes its own log, and some write to the journal instead.",
                  "consequence": "A finding in another log is missed, and the conclusion is wrong.",
                  "avoid": "Name the logs you searched, and say which you did not."
                }
              ],
              "nextStep": "That is the end of Linux Fundamentals. Next course: Networking Fundamentals, starting with IP addresses and the two versions. The bind address you read in lesson 8 is the same idea at a larger scale.\n\nBefore you move on, submit the four lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      }
    ],
    "isActive": true,
    "isPublished": true,
    "contentVersion": "1.0",
    "references": []
  },
  "networking-fundamentals": {
    "id": "",
    "title": "Networking Fundamentals",
    "slug": "networking-fundamentals",
    "description": "How data gets from a browser to a server and back: addresses, names, ports, TCP and UDP, firewalls, HTTP and what TLS does and does not protect.",
    "shortDescription": "How data gets from a browser to a server and back: addresses, names, ports, TCP and UDP, firewalls, HTTP and what TLS does and does not protect.",
    "category": "Beginner",
    "topic": "Network Security",
    "difficulty": "beginner",
    "icon": "book-open",
    "color": "#22d3ee",
    "prerequisites": [],
    "learningOutcomes": [],
    "tags": [],
    "totalDuration": 200,
    "totalPoints": 200,
    "moduleCount": 4,
    "modules": [
      {
        "title": "Addresses",
        "slug": "addresses",
        "order": 1,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 60,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "IP addresses and the two versions",
            "slug": "ip-addresses-and-the-two-versions",
            "order": 1,
            "objective": "Find the addresses your own machine uses and tell IPv4 from IPv6 on sight.",
            "screens": {
              "objective": "Find the addresses your own machine uses and tell IPv4 from IPv6 on sight.",
              "tryIt": "Open a terminal.\n\nLinux: ip addr\nWindows: ipconfig\n\nWrite every address you see, one per line, and next to each one where it appears to come from. Do not read further until the list is written.",
              "explanation": "An IP address names a machine on a network, the way a house number names a building on a street.\n\nThere are two versions. IPv4 looks like `192.168.1.10`: four numbers, each 0 to 255. There are about four billion of them, and the world ran out. IPv6 looks like `2001:db8::1`: eight groups of letters and numbers, separated by colons. There are enough for every device.\n\nMost machines have more than one address. `127.0.0.1` always means this machine. The address from your router is how your neighbours reach you. A public address is how the internet reaches you, and it often belongs to the router rather than your laptop.\n\nAn address is not a name. `example.com` is a name; the address is the number it turns into. You will see how that happens in lesson 4.",
              "questions": [
                {
                  "id": "ip-1",
                  "prompt": "Which of these is an IPv6 address?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "192.168.1.10"
                    },
                    {
                      "id": "b",
                      "text": "10.0.0.5"
                    },
                    {
                      "id": "c",
                      "text": "2001:db8::1"
                    },
                    {
                      "id": "d",
                      "text": "255.255.255.0"
                    }
                  ],
                  "explanation": "IPv6 uses colons and hexadecimal groups. The other three are IPv4, four numbers with dots.",
                  "label": "checked_by_site"
                },
                {
                  "id": "ip-2",
                  "prompt": "Type the address that always means this machine, and nothing else.",
                  "type": "short_answer",
                  "explanation": "127.0.0.1 is loopback: every machine uses it for itself. localhost is the name for the same thing.",
                  "label": "checked_by_site"
                },
                {
                  "id": "ip-3",
                  "prompt": "Why does one machine usually have more than one address? A complete answer says what at least two of them are for.",
                  "type": "long_answer",
                  "explanation": "One address is for the machine talking to itself (127.0.0.1), one is for the local network from the router, and a public address, often the router's, is how the internet reaches it.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Run `ip addr` on Linux, or `ipconfig` on Windows.\n\nWrite one line per address you find: the address, and one of these three words for what it is: loopback, local, or public.\n\nThen one more line: which of them could another machine on your home network use to reach you?",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "One line per address, each labelled loopback, local or public, and a final line naming one address another machine on the same network could use. A list copied from this lesson instead of from your own machine does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Thinking an IP address identifies a person.",
                  "why": "An address names a machine at a moment in time, and machines are shared, rented and reassigned.",
                  "consequence": "You draw a conclusion about a person from a number that belongs to a coffee shop's router.",
                  "avoid": "Treat an address as a location, and look for evidence beyond it."
                },
                {
                  "mistake": "Believing the public address is your laptop's.",
                  "why": "Most home networks share one public address through the router.",
                  "consequence": "You look for your laptop on the internet and find the router instead.",
                  "avoid": "Read the address your router gives you, and expect the public one to be the router's."
                },
                {
                  "mistake": "Assuming IPv6 can be ignored.",
                  "why": "Phones and home routers hand out IPv6 addresses by default now.",
                  "consequence": "A machine with no IPv6 plan is reachable by an address nobody wrote down.",
                  "avoid": "Run `ip addr` and read the colon-separated addresses as well as the dotted ones."
                }
              ],
              "nextStep": "Next lesson: Private and public ranges. You will decide from the number alone whether the internet can reach it.\n\nBefore you move on, submit the address lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Private and public ranges",
            "slug": "private-and-public-ranges",
            "order": 2,
            "objective": "Decide from an address alone whether the internet can reach it.",
            "screens": {
              "objective": "Decide from an address alone whether the internet can reach it.",
              "tryIt": "In a terminal:\n\nLinux: ip route\nWindows: ipconfig\n\nWrite your own address and your default gateway. Then answer in one line: do both of them start with the same two numbers?",
              "explanation": "Some addresses are private. They only work inside a network, and the internet never routes them. There are three blocks: `10.` anything, `172.16.` to `172.31.`, and `192.168.` anything.\n\nYour router hands out private addresses. When you reach the internet, the router rewrites your private address to its own public one and remembers the swap. That rewrite is called NAT. It is why two homes can both use `192.168.1.10` without colliding.\n\nPrivate does not mean secret. It means not routable. Your traffic still leaves the house; it just leaves under the router's address.\n\nIf a stranger's address is `192.168.1.10`, they are telling you they are behind a router, not where they are.",
              "questions": [
                {
                  "id": "priv-1",
                  "prompt": "Which of these can the internet route to directly?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "192.168.1.5"
                    },
                    {
                      "id": "b",
                      "text": "10.4.4.4"
                    },
                    {
                      "id": "c",
                      "text": "172.20.5.4"
                    },
                    {
                      "id": "d",
                      "text": "8.8.8.8"
                    }
                  ],
                  "explanation": "8.8.8.8 is a public address. The other three are inside private blocks.",
                  "label": "checked_by_site"
                },
                {
                  "id": "priv-2",
                  "prompt": "Is 172.20.5.4 a private address? Type yes or no.",
                  "type": "short_answer",
                  "explanation": "172.16.0.0 to 172.31.255.255 is private, and 172.20 is inside that range.",
                  "label": "checked_by_site"
                },
                {
                  "id": "priv-3",
                  "prompt": "Two different homes both use 192.168.1.10. Why does that not break anything, and what does the router do about it?",
                  "type": "long_answer",
                  "explanation": "Private addresses are not routed on the internet, so the same one can exist in many homes. The router rewrites the private address to its own public address on the way out, which is NAT.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Find two addresses on your own machine or network:\n\n1. the private address your machine was given,\n2. your public address, from `curl ifconfig.me` on Linux or by searching \"what is my ip\" in a browser.\n\nWrite both, then one sentence on why they are different, and one sentence on which of the two a website sees.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Both addresses, a sentence that names the router's rewrite as the reason they differ, and a sentence saying the site sees the public one. Guessed addresses do not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating private as secret.",
                  "why": "Private addresses are not routable, but the traffic still leaves through the router.",
                  "consequence": "You assume a private address hides you, and it does not.",
                  "avoid": "Read private as \"inside only\", and look for what actually leaves the network."
                },
                {
                  "mistake": "Reading any address starting with 192 as private.",
                  "why": "Only 192.168. is private. 192.0.2.5, for example, is not.",
                  "consequence": "You misjudge who can reach a machine from one glance at the first number.",
                  "avoid": "Check the full range, not the first three digits."
                },
                {
                  "mistake": "Assuming the public address is the laptop's.",
                  "why": "NAT means the public address belongs to the router.",
                  "consequence": "You look for the wrong machine when something arrives from outside.",
                  "avoid": "Compare the router's address with the one a website reports."
                }
              ],
              "nextStep": "Next lesson: Subnets and gateways in plain terms. You will read your routing table and say which addresses are local.\n\nBefore you move on, submit the two addresses and the two sentences."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Subnets and gateways in plain terms",
            "slug": "subnets-and-gateways-in-plain-terms",
            "order": 3,
            "objective": "Read your routing table and say which addresses your machine reaches directly.",
            "screens": {
              "objective": "Read your routing table and say which addresses your machine reaches directly.",
              "tryIt": "In a terminal:\n\nLinux: ip route\nWindows: route print\n\nWrite the line that starts with `default` and the address in it. Then write the other line, the one that names your own network.",
              "explanation": "A subnet is a group of addresses that can reach each other without a router. Your home network is one.\n\nThe gateway is the machine that forwards everything else. On a home network it is the router. Its address appears on the `default` line.\n\nYour machine checks the destination before sending. If the address is inside your subnet, it sends straight there. If it is outside, it hands the packet to the gateway and lets the router work it out.\n\nThe `/24` in `192.168.1.10/24` says how much of the address names the network. A `/24` means the first three numbers are the network and the last one is the machine. Two addresses with the same first three numbers are neighbours.\n\nYou do not need the arithmetic yet. You need to read the two lines.",
              "questions": [
                {
                  "id": "sub-1",
                  "prompt": "Your address is 192.168.1.10/24. Which of these is in your subnet?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "192.168.2.5"
                    },
                    {
                      "id": "b",
                      "text": "192.168.1.200"
                    },
                    {
                      "id": "c",
                      "text": "10.0.0.5"
                    },
                    {
                      "id": "d",
                      "text": "8.8.8.8"
                    }
                  ],
                  "explanation": "With /24, the first three numbers must match: 192.168.1.",
                  "label": "checked_by_site"
                },
                {
                  "id": "sub-2",
                  "prompt": "In 192.168.1.10/24, how many bits name the network? Type the number.",
                  "type": "short_answer",
                  "explanation": "The number after the slash is the network part: 24 bits, which is the first three numbers.",
                  "label": "checked_by_site"
                },
                {
                  "id": "sub-3",
                  "prompt": "What does the gateway do, and when does your machine use it?",
                  "type": "long_answer",
                  "explanation": "The gateway forwards packets to addresses outside your subnet. Your machine uses it whenever the destination is not local, and sends directly when it is.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Run `ip route` on Linux, or `route print` on Windows.\n\nWrite three lines: your default gateway, your own subnet, and the address your machine uses.\n\nThen answer one question in a sentence: if you pinged 1.1.1.1, would the packet go through the gateway or straight out? Say how you know.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Three values taken from your own routing table, and a sentence that answers the question with a reason from the table, such as 1.1.1.1 not being in your subnet.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Thinking the gateway is the internet.",
                  "why": "The gateway is the next machine on the way out, and there are more after it.",
                  "consequence": "You blame your router for a problem three networks away.",
                  "avoid": "Read the default route as \"hand it to this machine\", not \"arrive here\"."
                },
                {
                  "mistake": "Assuming every network is a /24.",
                  "why": "The size is set by the network you joined, and it can be much larger or smaller.",
                  "consequence": "You decide two machines are neighbours when they are not.",
                  "avoid": "Read the number after the slash before comparing addresses."
                },
                {
                  "mistake": "Assuming two private addresses are on the same network.",
                  "why": "Private ranges are large, and they are cut into many separate subnets.",
                  "consequence": "You expect a machine at 10.1.2.3 to reach 10.9.8.7 directly, and it cannot.",
                  "avoid": "Compare the network part of both addresses, not just the first number."
                }
              ],
              "nextStep": "Next lesson: Why DNS exists. You will turn a name into an address and see what the answer really is.\n\nBefore you move on, submit the three lines and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Names",
        "slug": "names",
        "order": 2,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Why DNS exists",
            "slug": "why-dns-exists",
            "order": 1,
            "objective": "Turn a name into an address yourself, and explain why the answer can change.",
            "screens": {
              "objective": "Turn a name into an address yourself, and explain why the answer can change.",
              "tryIt": "In a terminal:\n\ngetent hosts example.com\n\nWrite the line it printed, and count how many addresses came back. Then run it a second time and write whether the answer was the same.",
              "explanation": "People remember names. Machines route addresses. DNS is the system that turns one into the other.\n\nNo single computer holds every name. A resolver asks, step by step: the root servers, then the servers for the ending (`.com`), then the server that owns the name. The answer comes back with a lifetime, in seconds, and the resolver keeps it until it expires.\n\nOne name can return several addresses, and the order can change between lookups. That is normal: it spreads load and lets a service move a machine without renaming anything.\n\nA name is not a machine. `example.com` can point at one address today and a different one next month, and nothing about the name changes. When you investigate a problem, write down the address you actually got and when you got it.",
              "questions": [
                {
                  "id": "dns-1",
                  "prompt": "What does DNS do?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "turns a name into an address"
                    },
                    {
                      "id": "b",
                      "text": "encrypts a connection"
                    },
                    {
                      "id": "c",
                      "text": "blocks bad traffic"
                    },
                    {
                      "id": "d",
                      "text": "assigns addresses to machines"
                    }
                  ],
                  "explanation": "DNS translates names to addresses. Addressing is done by DHCP or by hand, encryption by TLS.",
                  "label": "checked_by_site"
                },
                {
                  "id": "dns-2",
                  "prompt": "Which record type holds the IPv4 address for a name? Type the single letter.",
                  "type": "short_answer",
                  "explanation": "An A record holds an IPv4 address. AAAA holds an IPv6 one.",
                  "label": "checked_by_site"
                },
                {
                  "id": "dns-3",
                  "prompt": "Why can the same name return different addresses on two lookups? A complete answer gives two reasons.",
                  "type": "long_answer",
                  "explanation": "A name can have several addresses for load spreading, and the answer is cached with a lifetime, so different resolvers or different times can return different ones.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Resolve two names and compare:\n\ngetent hosts example.com\ngetent hosts cloudflare.com\n\nWrite one line per name with the addresses you got. Then one sentence: what did the two answers have in common, and what was different?",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "One line per name with the real addresses your machine returned, and a sentence that names a real difference, such as one returning IPv6 addresses and the other IPv4, or different numbers of answers.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Believing a name belongs to one fixed machine.",
                  "why": "A name points at whatever address its owner set, and that can change at any time.",
                  "consequence": "You compare notes with someone, see different addresses, and assume one of you is wrong.",
                  "avoid": "Record the address and the time, and expect the answer to move."
                },
                {
                  "mistake": "Thinking DNS is one server somewhere.",
                  "why": "It is a hierarchy of servers, plus caches in between.",
                  "consequence": "You cannot explain why one person sees the new site and another still sees the old one.",
                  "avoid": "Remember the cache and its lifetime when an answer looks stale."
                },
                {
                  "mistake": "Confusing the name with the site.",
                  "why": "The name only says which address to try; the site is what answers there.",
                  "consequence": "You blame DNS for an error that came from the web server.",
                  "avoid": "Resolve the name first. If you get an address, DNS is not the problem."
                }
              ],
              "nextStep": "Next lesson: What a lookup asks, and what happens when it fails. You will read a failed lookup and say which part failed.\n\nBefore you move on, submit the two lines and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What a lookup asks and what happens when it fails",
            "slug": "what-a-lookup-asks-and-what-happens-when-it-fails",
            "order": 2,
            "objective": "Read a failed lookup and say whether the name, the resolver or the answer failed.",
            "screens": {
              "objective": "Read a failed lookup and say whether the name, the resolver or the answer failed.",
              "tryIt": "In a terminal, run both:\n\ngetent hosts example.com\ngetent hosts does-not-exist-zdg.example\n\nWrite the exact line each one printed. One succeeded and one did not. Do not read further until both lines are written.",
              "explanation": "A lookup asks one question: what address belongs to this name?\n\nThe answers fail in different ways, and each way points somewhere else.\n\n`NXDOMAIN` means the name does not exist. The resolver asked and was told there is nothing there. Check your spelling.\n\n`SERVFAIL` means the resolver could not get an answer at all. The name may exist; the lookup failed.\n\nA timeout means nothing answered. The resolver itself, or the network to it, is the problem.\n\nOne more thing sits in front of DNS. `/etc/hosts` on Linux, and a hosts file on Windows, can name an address directly. It is read first, so an entry there wins over DNS and explains a lookup that returns the wrong address.",
              "questions": [
                {
                  "id": "look-1",
                  "prompt": "What does NXDOMAIN mean?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the name does not exist"
                    },
                    {
                      "id": "b",
                      "text": "the resolver is down"
                    },
                    {
                      "id": "c",
                      "text": "the site is down"
                    },
                    {
                      "id": "d",
                      "text": "the address is private"
                    }
                  ],
                  "explanation": "NXDOMAIN is an answer: the name is not there. SERVFAIL and timeouts are failures to get an answer.",
                  "label": "checked_by_site"
                },
                {
                  "id": "look-2",
                  "prompt": "Type the path of the Linux file that can name an address directly and is read before DNS.",
                  "type": "short_answer",
                  "explanation": "/etc/hosts is checked first, which is why a wrong entry there beats a correct DNS answer.",
                  "label": "checked_by_site"
                },
                {
                  "id": "look-3",
                  "prompt": "NXDOMAIN, SERVFAIL and a timeout each point somewhere different. Say where each one points.",
                  "type": "long_answer",
                  "explanation": "NXDOMAIN means the name does not exist, so check the spelling. SERVFAIL means the resolver could not get an answer. A timeout means nothing answered, so the resolver or the network to it is the problem.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Cause two different failures and compare them:\n\ngetent hosts does-not-exist-zdg.example\ndig @1.1.1.1 does-not-exist-zdg.example\n\nWrite the exact message each one printed, then one sentence on whether they failed the same way, and why.\n\nIf `dig` is not installed, say so and use `nslookup` instead.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Both messages copied word for word, and a sentence that names the real difference, such as the same NXDOMAIN coming from a different resolver. A guessed message does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Reading every failed lookup as \"the site is down\".",
                  "why": "A lookup failure is about the name, not about the service behind it.",
                  "consequence": "You wait for a site that is running, or chase an outage that is not there.",
                  "avoid": "Read which failure it was before deciding anything."
                },
                {
                  "mistake": "Editing DNS settings when the hosts file is the cause.",
                  "why": "The hosts file is read first and wins.",
                  "consequence": "You change resolvers for an hour while the wrong line sits in a file on your own machine.",
                  "avoid": "Read `/etc/hosts` before touching DNS settings."
                },
                {
                  "mistake": "Retrying a SERVFAIL until it works.",
                  "why": "A SERVFAIL is an answer about the resolver's failure, not a coin flip.",
                  "consequence": "You learn nothing and the same failure returns.",
                  "avoid": "Try a different resolver once, and compare the two answers."
                }
              ],
              "nextStep": "Next lesson: Ports. You will see how one address serves many services.\n\nBefore you move on, submit the two messages and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Connections",
        "slug": "connections",
        "order": 3,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 60,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Ports",
            "slug": "ports",
            "order": 1,
            "objective": "Read a connection and tell the server's port from the client's.",
            "screens": {
              "objective": "Read a connection and tell the server's port from the client's.",
              "tryIt": "Open a browser tab to any site, then in a terminal:\n\nss -tun\n\nWrite one line with two addresses in it, and mark which side has the lower port number.",
              "explanation": "One address can serve many services. The port number says which one.\n\nA server listens on a fixed port that everyone agrees on: 22 for SSH, 80 for HTTP, 443 for HTTPS, 53 for DNS. You do not choose it; the service does.\n\nA client uses a high, random port for each connection, so two tabs to the same site do not collide. That port is temporary.\n\nA connection is named by both ends: your address and port, and their address and port. The pair is what identifies one conversation out of many.\n\nSo when you read `192.168.1.10:51544 -> 93.184.216.34:443`, the right-hand port tells you the service, and the left-hand port is your side of this one conversation.",
              "questions": [
                {
                  "id": "port-1",
                  "prompt": "In 192.168.1.10:51544 -> 93.184.216.34:443, which side is the server?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the left, port 51544"
                    },
                    {
                      "id": "b",
                      "text": "the right, port 443"
                    },
                    {
                      "id": "c",
                      "text": "both"
                    },
                    {
                      "id": "d",
                      "text": "neither"
                    }
                  ],
                  "explanation": "443 is the fixed HTTPS port, so the right-hand side is the server. 51544 is the client's temporary port.",
                  "label": "checked_by_site"
                },
                {
                  "id": "port-2",
                  "prompt": "Which port does HTTPS use by default? Type the number.",
                  "type": "short_answer",
                  "explanation": "HTTPS listens on 443. HTTP listens on 80.",
                  "label": "checked_by_site"
                },
                {
                  "id": "port-3",
                  "prompt": "Why is the client's port random and the server's fixed?",
                  "type": "long_answer",
                  "explanation": "The server's port is fixed so clients know where to connect. The client's port is random and temporary so many connections from one machine do not collide.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "With a browser open, run `ss -tun`.\n\nPick one connection and write four lines: your address and port, the remote address and port, which port names the service, and what service you think it is. Then one sentence on how you decided.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with real values from your own machine, and a sentence that ties the service to the fixed port, not to a guess about the address.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Thinking a port number proves what the service is.",
                  "why": "Any program can listen on any port, and 8080 can be anything.",
                  "consequence": "You label a service from its port and are wrong about what is running.",
                  "avoid": "Match the port to the process, as the Linux course's port lesson shows."
                },
                {
                  "mistake": "Expecting the client port to stay the same.",
                  "why": "Each connection gets its own temporary port.",
                  "consequence": "You look for a connection that has already closed, under a number that changed.",
                  "avoid": "Match on the remote address and port instead."
                },
                {
                  "mistake": "Treating an open port as a vulnerability by itself.",
                  "why": "A port is where a service answers, and most services are meant to.",
                  "consequence": "You chase every listening port and miss the one that should not be there.",
                  "avoid": "Ask what the service is and who needs it before judging the port."
                }
              ],
              "nextStep": "Next lesson: TCP and UDP in one page each. You will say which of the two a job needs.\n\nBefore you move on, submit the four lines and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "TCP and UDP in one page each",
            "slug": "tcp-and-udp-in-one-page-each",
            "order": 2,
            "objective": "Say which of the two transports a job needs, and why.",
            "screens": {
              "objective": "Say which of the two transports a job needs, and why.",
              "tryIt": "In a terminal:\n\nss -tun\n\nWrite one line that starts with tcp and one that starts with udp. If you see no udp line, open a browser and run it again, then write what you see.",
              "explanation": "Two transports carry most traffic, and they make different promises.\n\nTCP sets up a connection first, numbers every byte, asks for anything lost, and puts the pieces back in order. Web pages, SSH and email use it. The cost is a round trip before any data moves.\n\nUDP sends each message on its own, with no setup and no confirmation. DNS, live video and games use it. The cost is that a lost message is simply lost, and the program has to cope.\n\nBoth travel inside IP packets, and neither one is secure on its own. Encryption is a separate layer, which is what TLS adds.\n\nSo the question is not which is better. It is what the job needs: every byte in order, or the newest data as fast as possible.",
              "questions": [
                {
                  "id": "tcp-1",
                  "prompt": "Which transport suits a live video call?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "TCP, because every frame must arrive"
                    },
                    {
                      "id": "b",
                      "text": "UDP, because the newest frame matters more than the lost ones"
                    },
                    {
                      "id": "c",
                      "text": "Neither"
                    },
                    {
                      "id": "d",
                      "text": "Both equally"
                    }
                  ],
                  "explanation": "A late frame is useless in a call. UDP lets the program drop it and carry on.",
                  "label": "checked_by_site"
                },
                {
                  "id": "tcp-2",
                  "prompt": "Which transport confirms delivery and re-sends what was lost? Type the three letters.",
                  "type": "short_answer",
                  "explanation": "TCP numbers the bytes, acknowledges them and re-sends losses. UDP does none of that.",
                  "label": "checked_by_site"
                },
                {
                  "id": "tcp-3",
                  "prompt": "Why does a file download use TCP while a DNS lookup usually uses UDP?",
                  "type": "long_answer",
                  "explanation": "A download needs every byte in order, so TCP's acknowledgement and retransmission matter. A DNS lookup is one small question and one small answer, where setting up a connection would cost more than it saves.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Run `ss -tun` and find one TCP connection and one UDP socket.\n\nWrite three lines: the TCP one and what it is for, the UDP one and what it is for, and one sentence on what would go wrong if each used the other transport.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Two real entries from your own machine, each tied to a service you can name, and a sentence that gives a concrete consequence for each swap.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Calling UDP useless because it is unreliable.",
                  "why": "Unreliable means it does not re-send, not that it fails.",
                  "consequence": "You build a delay into something that needed speed.",
                  "avoid": "Ask what happens to one lost message before choosing."
                },
                {
                  "mistake": "Thinking TCP means secure.",
                  "why": "TCP guarantees delivery and order, nothing more.",
                  "consequence": "You trust a connection that anyone on the path can read.",
                  "avoid": "Look for TLS when confidentiality matters."
                },
                {
                  "mistake": "Blaming the transport for a blocked port.",
                  "why": "A blocked port is a firewall or a service that is not running.",
                  "consequence": "You debug the protocol while the packet never arrives.",
                  "avoid": "Check the service and the rules before the transport."
                }
              ],
              "nextStep": "Next lesson: What a firewall actually blocks. You will say what a rule can see, and what it cannot.\n\nBefore you move on, submit the three lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What a firewall actually blocks",
            "slug": "what-a-firewall-actually-blocks",
            "order": 3,
            "objective": "Say what a firewall rule can match on, and what it cannot see.",
            "screens": {
              "objective": "Say what a firewall rule can match on, and what it cannot see.",
              "tryIt": "In a terminal:\n\nss -ltn\n\nWrite every listening port and the address it is bound to. Note any bound to 0.0.0.0 or [::] rather than 127.0.0.1.",
              "explanation": "A firewall decides, per connection, whether to let it through. Its rules match on facts about the packet: the source and destination address, the port, the protocol, and the direction.\n\nMost firewalls end with a default rule. Either everything not allowed is dropped, or everything not blocked is allowed. The first is safer, and it is what \"default deny\" means.\n\nWhat a firewall cannot see is what happens after the connection. If the service behind the port is badly written, the firewall let the attack in through an open door.\n\nIt also cannot fix where a service listens. A program bound to 0.0.0.0 answers every network it can reach; bound to 127.0.0.1, only this machine can connect. That choice is made by the service, not by a rule.\n\nA firewall narrows who can knock. It never makes the room inside safe.",
              "questions": [
                {
                  "id": "fw-1",
                  "prompt": "What can a firewall rule match on?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the contents of a web form"
                    },
                    {
                      "id": "b",
                      "text": "address, port, protocol and direction"
                    },
                    {
                      "id": "c",
                      "text": "whether a password is strong"
                    },
                    {
                      "id": "d",
                      "text": "the file a program writes"
                    }
                  ],
                  "explanation": "Rules work on connection facts. What a form contains is invisible to them.",
                  "label": "checked_by_site"
                },
                {
                  "id": "fw-2",
                  "prompt": "Type the address a service binds to if only this machine may connect to it.",
                  "type": "short_answer",
                  "explanation": "127.0.0.1 is loopback. A service bound there is unreachable from the network, whatever the firewall says.",
                  "label": "checked_by_site"
                },
                {
                  "id": "fw-3",
                  "prompt": "Why does a firewall not make a badly written service safe? A complete answer says what the firewall decides and what it never sees.",
                  "type": "long_answer",
                  "explanation": "The firewall decides whether the connection is allowed, and then it is out of the picture. It never sees what the service does with the request, so a vulnerability behind an allowed port is still reachable.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Run `ss -ltn` and pick one listening port.\n\nWrite four lines: the port, the address it is bound to, whether that address means this machine only or every network, and one sentence on whether a firewall rule alone would make it safe.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with real values, and a sentence that separates what the bind address controls from what the firewall controls. If every service is on 127.0.0.1, say so: that is a real answer.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating NAT as a firewall.",
                  "why": "NAT rewrites addresses. It was not designed to decide what is allowed.",
                  "consequence": "You count on a side effect for protection it does not provide.",
                  "avoid": "Look for actual rules, not for the router's address translation."
                },
                {
                  "mistake": "Believing a firewall inspects application content.",
                  "why": "Ordinary rules see addresses, ports and protocols.",
                  "consequence": "You assume a form is protected when only the port is filtered.",
                  "avoid": "Fix the service, and use content inspection only where it exists."
                },
                {
                  "mistake": "Opening a port \"temporarily\" and forgetting it.",
                  "why": "Rules outlive the reason they were added.",
                  "consequence": "A service stays reachable long after the test that needed it.",
                  "avoid": "Write down every rule you add, with the reason and the date to remove it."
                }
              ],
              "nextStep": "Next lesson: HTTP requests and responses. You will read a status code and say whose problem it is.\n\nBefore you move on, submit the four lines."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "The web on top",
        "slug": "the-web-on-top",
        "order": 4,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "HTTP requests and responses",
            "slug": "http-requests-and-responses",
            "order": 1,
            "objective": "Read one request and one response and say what the status code tells you.",
            "screens": {
              "objective": "Read one request and one response and say what the status code tells you.",
              "tryIt": "In a terminal:\n\ncurl -sSI https://example.com\ncurl -sS -o /dev/null -w '%{http_code}\\n' https://example.com/nope-zdg\n\nWrite the status line from the first, and the number the second printed.",
              "explanation": "A request is a method, a path and some headers. `GET /index.html` asks for a page. The headers say what the client can accept and who it is.\n\nA response is a status, some headers and usually a body. The status is three digits, and the first digit is the whole story:\n\n2xx worked. 3xx look somewhere else. 4xx the request was wrong: 404 means no such path. 5xx the server failed while handling a good request.\n\nHeaders carry the details: the type of the body, its length, caching, and cookies.\n\nHTTPS is the same conversation inside TLS. The words on the wire are encrypted; the meaning is identical.\n\nSo when something breaks, the first question is which side failed. 4xx is usually yours to fix. 5xx is usually theirs.",
              "questions": [
                {
                  "id": "http-1",
                  "prompt": "A page returns 500. Whose side failed?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "yours: the request was wrong"
                    },
                    {
                      "id": "b",
                      "text": "the server's: it failed while handling a good request"
                    },
                    {
                      "id": "c",
                      "text": "the network's"
                    },
                    {
                      "id": "d",
                      "text": "the certificate's"
                    }
                  ],
                  "explanation": "5xx is the server failing. 4xx is the request being wrong.",
                  "label": "checked_by_site"
                },
                {
                  "id": "http-2",
                  "prompt": "Type the three-digit status that means the request succeeded.",
                  "type": "short_answer",
                  "explanation": "200 OK is the ordinary success. Any 2xx means it worked.",
                  "label": "checked_by_site"
                },
                {
                  "id": "http-3",
                  "prompt": "A response is 302. What does that tell you, and where do you look next?",
                  "type": "long_answer",
                  "explanation": "302 means the resource has moved and the response says where. You follow the Location header and read the response from that address.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Request three things with curl:\n\n1. a page that exists,\n2. a path that does not,\n3. a URL that redirects (try http://example.com).\n\nWrite the status for each, one header from each response, and one sentence saying which side each problem was on.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Three statuses you actually received, one real header from each response, and a sentence that puts each status on the right side. A status you did not see does not count.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating every error as the server's fault.",
                  "why": "4xx means the request was wrong, and that is usually the client's side.",
                  "consequence": "You wait for someone else to fix a path you typed wrong.",
                  "avoid": "Read the first digit before deciding whose problem it is."
                },
                {
                  "mistake": "Ignoring a redirect.",
                  "why": "A 3xx answer is not the page; it is directions to the page.",
                  "consequence": "You read the wrong body and conclude the page is empty.",
                  "avoid": "Follow the Location header and read that response."
                },
                {
                  "mistake": "Assuming 200 means the page is correct.",
                  "why": "200 means the request worked, not that the content is right.",
                  "consequence": "A wrong page served successfully passes your check.",
                  "avoid": "Read the body as well as the status."
                }
              ],
              "nextStep": "Next lesson: What TLS protects and what it does not. You will read a certificate and say what it proves.\n\nBefore you move on, submit the three statuses, the headers and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What TLS protects and what it does not",
            "slug": "what-tls-protects-and-what-it-does-not",
            "order": 2,
            "objective": "Read a certificate and say what the padlock proves and what it leaves uncovered.",
            "screens": {
              "objective": "Read a certificate and say what the padlock proves and what it leaves uncovered.",
              "tryIt": "In a terminal:\n\necho | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -subject -issuer -enddate\n\nWrite the name on the certificate, who issued it, and the date it expires.",
              "explanation": "TLS does three things. It encrypts the connection, so nobody in between can read it. It checks that the server holds a certificate for the name you asked for. And it detects tampering, so a changed byte is noticed.\n\nThat is a real protection, and it is also a narrow one.\n\nThe padlock does not say the site is honest. A convincing fake shop has a valid certificate too.\n\nIt does not hide the name you visited or the address you visited from anyone watching the network.\n\nIt does not protect the server from a badly written program behind it.\n\nAnd it expires. An expired certificate is a warning that the site stopped renewing it, not proof of an attack, but not something to click past without thinking either.",
              "questions": [
                {
                  "id": "tls-1",
                  "prompt": "What does the padlock prove?",
                  "type": "single_choice",
                  "options": [
                    {
                      "id": "a",
                      "text": "the site is trustworthy"
                    },
                    {
                      "id": "b",
                      "text": "the connection is encrypted to a server holding a certificate for that name"
                    },
                    {
                      "id": "c",
                      "text": "the site has no vulnerabilities"
                    },
                    {
                      "id": "d",
                      "text": "the site is new"
                    }
                  ],
                  "explanation": "The padlock is about the connection and the name. It says nothing about the people behind the site.",
                  "label": "checked_by_site"
                },
                {
                  "id": "tls-2",
                  "prompt": "Which port does HTTPS use by default? Type the number.",
                  "type": "short_answer",
                  "explanation": "HTTPS is HTTP inside TLS, on port 443.",
                  "label": "checked_by_site"
                },
                {
                  "id": "tls-3",
                  "prompt": "Name two things TLS does not protect, and say why each one still matters.",
                  "type": "long_answer",
                  "explanation": "It does not prove the site is honest, because a fake site can hold a valid certificate. It does not hide which name you visited, because the name is visible on the way to the server.",
                  "label": "checked_by_site"
                }
              ],
              "independentTask": "Inspect one certificate from any site you use:\n\necho | openssl s_client -connect SITE:443 -servername SITE 2>/dev/null | openssl x509 -noout -subject -issuer -enddate\n\nWrite four lines: the site, the name on the certificate, the issuer, and the expiry date. Then one sentence on what that certificate does not tell you about the site.",
              "evidence": {
                "required": true,
                "kind": "written_response",
                "rubric": "Four lines with values from the certificate you actually fetched, and a sentence that names something TLS does not cover, such as the site's honesty or its code.",
                "label": "your_own_word"
              },
              "mistakes": [
                {
                  "mistake": "Treating the padlock as a safety verdict.",
                  "why": "It proves the connection is encrypted to the named server, nothing more.",
                  "consequence": "You trust a phishing site because the browser showed a lock.",
                  "avoid": "Read the name on the certificate, not just the icon."
                },
                {
                  "mistake": "Clicking past an expired certificate without reading it.",
                  "why": "Expiry is a fact about the site's maintenance, and it can also be an interception attempt.",
                  "consequence": "You accept a certificate that was not meant for that name.",
                  "avoid": "Read the name and the issuer before you continue."
                },
                {
                  "mistake": "Assuming TLS hides which site you visited.",
                  "why": "The name is visible in the handshake and in DNS.",
                  "consequence": "You believe a visit is private when the network can see where you went.",
                  "avoid": "Treat the destination as visible, and protect the content, not the visit."
                }
              ],
              "nextStep": "That is the end of Networking Fundamentals. Next course: Security Fundamentals, starting with confidentiality, integrity and availability.\n\nBefore you move on, submit the four lines and the sentence."
            },
            "estimatedMinutes": 20,
            "contentVersion": "2.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      }
    ],
    "isActive": true,
    "isPublished": true,
    "contentVersion": "1.0",
    "references": []
  },
  "security-fundamentals": {
    "id": "",
    "title": "Security Fundamentals",
    "slug": "security-fundamentals",
    "description": "What security is for, how attacks and defences are described in ATT&CK v19 and the kill chain, and how to work legally and report honestly. Names OWASP Top 10:2025.",
    "shortDescription": "What security is for, how attacks and defences are described in ATT&CK v19 and the kill chain, and how to work legally and report honestly. Names OWASP Top 10:2025.",
    "category": "Beginner",
    "topic": "General",
    "difficulty": "beginner",
    "icon": "book-open",
    "color": "#22d3ee",
    "prerequisites": [],
    "learningOutcomes": [],
    "tags": [],
    "totalDuration": 175,
    "totalPoints": 200,
    "moduleCount": 4,
    "modules": [
      {
        "title": "What security is for",
        "slug": "what-security-is-for",
        "order": 1,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Confidentiality, integrity, availability",
            "slug": "confidentiality-integrity-availability",
            "order": 1,
            "objective": "Name the three properties security protects, and give a real failure of each.",
            "body": "Security has three jobs, and almost every control you will meet serves one of them. They are called confidentiality, integrity and availability, and the shorthand is the CIA triad.\n\nConfidentiality means only the right people can read something. A stolen laptop with an unencrypted disk is a confidentiality failure. So is a database left readable by every account on the server.\n\nIntegrity means the data is what it claims to be and nobody changed it quietly. A file that was edited in transit, a log someone deleted, or a payment amount altered by one digit are integrity failures. Integrity is the one beginners forget, because the damage is invisible until you compare against something you trust.\n\nAvailability means the service is there when it is needed. Ransomware is an availability attack first and a confidentiality question second, which is why offline backups matter more than a clever antivirus.\n\nThe three pull against each other, and that tension is the real design work. Lock everything down and availability suffers. Make it open and convenient and confidentiality goes. A useful habit when you read about any control is to ask which of the three it serves and which of the other two it costs. That question alone will make you read security advice more critically than most people do.\n\nPractice: pick one app you use daily and write one realistic failure for each of the three properties. Keep them specific, not abstract. Write them down rather than thinking them through, because the third one is always the hardest to find.",
            "practice": "Pick one app you use daily and write one specific, realistic failure for each of confidentiality, integrity and availability.",
            "knowledgeCheck": {
              "question": "Ransomware encrypts a company's files. Which property is hit first?",
              "options": [
                "A. Confidentiality",
                "B. Integrity",
                "C. Availability",
                "D. None of them"
              ],
              "answer": "C. Availability.",
              "explanation": "Encrypted files cannot be read by their owners, so the service stops. Confidentiality may also be threatened if the attacker copies data before encrypting, which is why modern ransomware cases ask both questions."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Risk as likelihood times impact",
            "slug": "risk-as-likelihood-times-impact",
            "order": 2,
            "objective": "Score a risk in a way you can defend, and tell a risk from a vulnerability.",
            "body": "A vulnerability is a weakness. A threat is someone or something that could use it. Risk is what you get when you put them together with what it would cost you, and the simplest useful formula is likelihood multiplied by impact.\n\nLikelihood is how probable the event is, given who can reach the weakness. A missing patch on a server exposed to the internet has high likelihood. The same missing patch on a laptop that never leaves a locked office has lower likelihood, even though the vulnerability is identical.\n\nImpact is what it costs if it happens: money, downtime, data loss, legal exposure, reputation. A test server that can be rebuilt in an hour has low impact. The only copy of a customer database has high impact.\n\nScore both from 1 to 5, multiply, and you have a number between 1 and 25 that you can defend in a conversation. It is not precise and it is not meant to be. Its value is that it forces two separate judgements instead of one vague feeling, and it makes disagreement specific: if two people score the same risk differently, you can see whether they disagree about likelihood or about impact.\n\nThe common beginner error is to call every finding critical. That is not caution, it is noise, and it trains the people who read your reports to stop reading them.\n\nPractice: pick three risks on your own machine or accounts, score likelihood and impact for each, and rank them by the product. Write one line on why the top one is on top.",
            "practice": "Score three risks on your own machine from 1 to 5 on likelihood and impact, multiply, and rank them. Justify the top one in one line.",
            "knowledgeCheck": {
              "question": "Two servers have the same unpatched service. One is internet facing, one is on an isolated internal network. What changes?",
              "options": [
                "A. The vulnerability",
                "B. The likelihood",
                "C. The impact",
                "D. Nothing"
              ],
              "answer": "B. The likelihood.",
              "explanation": "The weakness is identical. What differs is who can reach it, which is exactly the likelihood half of the score. This is why exposure is the first thing to establish about any finding."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "How attacks are described",
        "slug": "how-attacks-are-described",
        "order": 2,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 55,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "The kill chain",
            "slug": "the-kill-chain",
            "order": 1,
            "objective": "Name the seven stages of the Cyber Kill Chain and use them to place one action in an attack.",
            "body": "The Cyber Kill Chain was published by Lockheed Martin in 2011, adapted from a military concept, and it breaks an intrusion into seven stages an attacker has to complete in order. It is useful because it turns \"we were hacked\" into a sequence you can point at.\n\nThe seven stages are reconnaissance, weaponization, delivery, exploitation, installation, command and control, and actions on objectives. Reconnaissance is gathering information about the target. Weaponization is building the thing that will be used, such as a document with a malicious macro. Delivery is getting it to the victim, by email for example. Exploitation is the code running. Installation is persistence, so the attacker survives a reboot. Command and control is the channel back to the attacker. Actions on objectives is whatever they came for: stealing data, encrypting files, moving further in.\n\nTwo honest notes. Microsoft's version of the model lists an eighth phase, monetization, which reflects ransomware economics rather than the original framework. And the chain is linear while real intrusions often loop back, so treat it as a map, not a law.\n\nThe value for a defender is that each stage is a chance to stop the attack, and the earlier the cheaper. Blocking delivery is easier than removing an established foothold.\n\nPractice: take a public incident summary you can find, or the five step narrative from Mission 5 on this site, and label each step with a stage. A step that fits two stages usually means you are describing a goal and a method at the same time.",
            "practice": "Take a public incident summary or the Mission 5 narrative and label each step with one of the seven stages. Note any step that fits two.",
            "knowledgeCheck": {
              "question": "An attacker builds a document with a malicious macro before sending it. Which stage is that?",
              "options": [
                "A. Delivery",
                "B. Weaponization",
                "C. Exploitation",
                "D. Installation"
              ],
              "answer": "B. Weaponization.",
              "explanation": "Building the tool is weaponization. Sending it is delivery, and the victim opening it is exploitation. Separating those three is exactly the clarity the model is for."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "ATT&CK v19 tactics, including Stealth and Defense Impairment",
            "slug": "att-ck-v19-tactics-including-stealth-and-defense-impairment",
            "order": 2,
            "objective": "Read the ATT&CK Enterprise tactic list as it stands in version 19, including the split of Defense Evasion.",
            "body": "MITRE ATT&CK is a knowledge base of how real adversaries behave, organised by tactic and technique. A tactic is the goal, a technique is how it is achieved. ATT&CK does not replace the kill chain; it fills in the detail of what happens inside each stage.\n\nAs of ATT&CK Enterprise version 19, there are fifteen tactics: Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Stealth, Defense Impairment, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, and Impact. The identifiers matter if you write reports, for example TA0001 for Initial Access and TA0040 for Impact.\n\nThe change worth knowing is that older material teaches fourteen tactics with a single tactic called Defense Evasion. In version 19 that has been split in two. TA0005 Stealth is about hiding and appearing normal. TA0112 Defense Impairment is about breaking the security mechanisms themselves, such as disabling logging or tampering with a sensor, so defenders cannot see or trust what is happening. Those are different goals and now have different names.\n\nIf a course, a job advert or a report still says fourteen tactics, it is describing an older version of the framework. That is not a scandal, but it is a sign to check the date on what you are reading.\n\nPractice: open the ATT&CK Enterprise tactics page, count the tactics yourself, and find the two that replaced Defense Evasion. Note the current date on the page. Bookmark the page rather than a screenshot of it, because the list is versioned and a picture cannot tell you which version it came from.",
            "practice": "Open attack.mitre.org/tactics/enterprise, count the tactics, and find the two that replaced Defense Evasion. Note the date you checked.",
            "knowledgeCheck": {
              "question": "An attacker disables the endpoint agent on a workstation. Which ATT&CK v19 tactic is that?",
              "options": [
                "A. Stealth (TA0005)",
                "B. Defense Impairment (TA0112)",
                "C. Persistence (TA0003)",
                "D. Impact (TA0040)"
              ],
              "answer": "B. Defense Impairment (TA0112).",
              "explanation": "Disabling the sensor breaks the defender's ability to see, which is the definition of Defense Impairment. Stealth is about hiding the activity itself, such as masquerading a process name."
            },
            "estimatedMinutes": 15,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Why frameworks beat stories",
            "slug": "why-frameworks-beat-stories",
            "order": 3,
            "objective": "Explain why a shared framework beats a narrative, and use one to compare two incidents.",
            "body": "Every incident can be told as a story, and stories are persuasive and hard to compare. Frameworks exist to make incidents comparable, and that is their whole value.\n\nA story says: someone got in through an email, moved around, and stole files. You cannot count it, rank it, or check whether your detection covers it. A framework says the same thing in a fixed vocabulary: initial access through a phishing attachment, execution of a script, credential access from the browser store, lateral movement over SMB, exfiltration to a cloud storage domain. Now two incidents can be placed side by side, a gap in coverage becomes visible, and a report can be checked by someone who was not there.\n\nThe cost is real. Frameworks are dry, they use words nobody outside the field knows, and they can tempt you into labelling instead of thinking. A beginner who maps every action to a technique and never says what it meant has learned the vocabulary and not the skill.\n\nThe way to use them well is to answer three questions in order. What did the attacker want at this step? Which technique describes how they did it? What would have shown it happening? The third question is the one that turns a framework into defence.\n\nFrameworks also age. ATT&CK is at version 19, the Cyber Kill Chain dates from 2011, and the OWASP Top 10 was refreshed in 2025. Naming the version you used is part of being trustworthy.\n\nPractice: take the same incident you labelled for the kill chain and write two sentences: what the attacker wanted at each step, and what would have shown it.",
            "practice": "Take the incident you labelled for the kill chain. For two steps, write what the attacker wanted and what would have shown it happening.",
            "knowledgeCheck": {
              "question": "What is the main reason to use a framework instead of a narrative?",
              "options": [
                "A. It sounds more professional",
                "B. It makes incidents comparable and coverage checkable",
                "C. It is required by law",
                "D. It is shorter"
              ],
              "answer": "B. It makes incidents comparable and coverage checkable.",
              "explanation": "A shared vocabulary lets two incidents be compared, gaps in detection become visible, and a report can be verified by someone else. The vocabulary is a tool, not the point."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "How defence is described",
        "slug": "how-defence-is-described",
        "order": 3,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Authentication and authorisation",
            "slug": "authentication-and-authorisation",
            "order": 1,
            "objective": "Tell authentication from authorisation, and explain why least privilege is the default to design for.",
            "body": "Two questions sit behind every access decision, and mixing them up causes a large share of real vulnerabilities.\n\nAuthentication asks who you are. It is the password, the passkey, the code from an app, the fingerprint. Authorisation asks what you may do, once that is settled. A system can authenticate you perfectly and still let you read someone else's invoice, because authentication was never the part that decides permissions.\n\nThat gap is where broken access control lives, and it is the top category in the OWASP Top 10:2025 for a reason. The classic test is to take a request you are allowed to make, change the identifier inside it, and see whether the server checks that the object belongs to you. If the check happens only in the interface, the answer is no.\n\nLeast privilege is the design principle that follows. Every account, every service and every token should have the smallest set of permissions it needs to do its job, and no more. A reporting job that reads one table does not need write access to the database. An admin who needs to reset a password does not need to read every mailbox.\n\nMulti factor authentication is the single highest value change for an account you care about, because it addresses the most common way authentication fails: the password was stolen and reused somewhere else.\n\nPractice: for one account you own, list what it can do and mark anything it does not actually need. Then check whether multi factor authentication is on.",
            "practice": "For one account you own, list what it can do, mark anything it does not need, and check whether MFA is enabled.",
            "knowledgeCheck": {
              "question": "A user is logged in and can open another user's invoice by changing the number in the URL. Which failure is that?",
              "options": [
                "A. Authentication",
                "B. Authorisation",
                "C. Encryption",
                "D. Availability"
              ],
              "answer": "B. Authorisation.",
              "explanation": "The user is authenticated correctly. The server failed to check whether this user may access that object, which is broken access control, the A01 category in the OWASP Top 10:2025."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Patching and logging, the boring wins",
            "slug": "patching-and-logging-the-boring-wins",
            "order": 2,
            "objective": "Explain why patching and logging do more for most organisations than any clever tool.",
            "body": "Two controls prevent more real damage than anything else in this course, and neither is interesting: patching and logging.\n\nPatching works because most successful intrusions use a vulnerability that already has a fix. A CVE identifier names a published vulnerability, vendors publish fixed versions, and the gap between publication and exploitation is often measured in days. The practical question is not whether to patch but how fast, and that depends on exposure: an internet facing service needs a shorter window than a laptop in a drawer. Knowing what you run and which version it is, which is called an inventory, is the boring prerequisite for all of it.\n\nLogging works because you cannot respond to what you cannot see. Authentication logs show a password attack in progress. Endpoint telemetry shows what ran. Cloud audit logs show who changed a permission. Firewall logs show scope. The failure mode is not usually a lack of logs but a lack of anyone reading them, or logs kept on the same machine an attacker controls.\n\nBoth controls fail in the same way: they are deferred because nothing bad has happened yet. That is exactly why they are worth writing down as commitments with dates, not intentions.\n\nPractice: check whether your own system updates are current, and find out whether it keeps a record of successful and failed logins. Both are read-only checks. Neither one is a project. Both are a routine with an owner and a date. Pick the date, then keep it, because a missed patch window is the first thing an incident review asks about.",
            "practice": "Check your system's update status, then find whether it records successful and failed logins. Change nothing.",
            "knowledgeCheck": {
              "question": "Why is an inventory of what you run a prerequisite for patching?",
              "options": [
                "A. It is required by law",
                "B. You cannot patch a version you do not know you are running",
                "C. It saves disk space",
                "D. It improves performance"
              ],
              "answer": "B. You cannot patch a version you do not know you are running.",
              "explanation": "Patching is a comparison between what is installed and what is fixed. Without an inventory you cannot make the comparison, which is why asset tracking appears in almost every serious security framework."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      },
      {
        "title": "Working legally and honestly",
        "slug": "working-legally-and-honestly",
        "order": 4,
        "description": "",
        "content": "",
        "type": "lesson",
        "duration": 40,
        "points": 50,
        "resources": [],
        "quizQuestions": [],
        "labReference": "",
        "lessons": [
          {
            "title": "Authorisation and scope",
            "slug": "authorisation-and-scope",
            "order": 1,
            "objective": "Explain what written authorisation is for, and state the boundary that separates research from intrusion.",
            "body": "The line between security work and a crime is permission, and permission is only real when it is written down and specific.\n\nAuthorisation names the systems, the time window, the techniques allowed, and the person who can grant it. \"My friend said I could test his site\" is not authorisation you can rely on, because your friend may not own the site, may not be able to grant it, and may change their mind after something breaks. A written scope protects both sides: it tells you where to stop and it tells them what you agreed to.\n\nScope also defines what is out of scope, and that part is usually more important. A shared hosting provider, a third party payment page, an employee's personal account: all common exclusions. Testing something outside scope is not thoroughness, it is a different act with a different legal position.\n\nThe boundary is worth stating plainly. Reading public information is research. Sending traffic to a system you do not own or have written permission to test is not. The same command can be a routine check on your own laptop and an offence on someone else's server, and the command does not change, only the authorisation does.\n\nComputer misuse law differs by country, so this lesson deliberately does not summarise any statute. The safe rule is the same everywhere: if you cannot point to written permission, do not send the packet.\n\nPractice: write a one page scope for a site or machine you own, including the out of scope list and the date range.",
            "practice": "Write a one page scope for a site or machine you own: what is in, what is out, the dates, and who authorised it.",
            "knowledgeCheck": {
              "question": "A friend asks you to test his company's website. What do you need before you start?",
              "options": [
                "A. Nothing, he asked",
                "B. Written authorisation from someone who can grant it for that site",
                "C. A faster internet connection",
                "D. A signed contract with you personally"
              ],
              "answer": "B. Written authorisation from someone who can grant it for that site.",
              "explanation": "The person asking may not own the site or be able to authorise testing. Written scope from the party that can grant it, naming the systems, is what makes the work legitimate."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Reporting honestly, and OWASP Top 10:2025",
            "slug": "reporting-honestly-and-owasp-top-10-2025",
            "order": 2,
            "objective": "Write a finding that separates fact from inference, and name the current OWASP Top 10 categories.",
            "body": "A security report is read by someone who has to decide what to fix, and its value depends on separating what you saw from what you think.\n\nEvery finding needs four parts: what it is, how to reproduce it, why it matters, and how to fix it. Reproduce means the exact request and the exact response, not a screenshot of a browser. Why it matters means impact in the reader's terms, not a score. How to fix it means a change a developer can make, such as checking ownership on the server rather than hiding a button.\n\nKeep fact and inference apart. \"The endpoint returned another user's invoice\" is a fact. \"An attacker could read every customer's invoices\" is an inference, and it should be labelled as one, with the evidence that supports it. Being wrong in public costs more than being cautious.\n\nFor web findings there is a shared list to map against: the OWASP Top 10:2025, the current edition. Its categories are A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, and A10 Mishandling of Exceptional Conditions. A03 and A10 are new as categories compared with the 2021 edition, which is why any material still citing the 2021 list is out of date.\n\nPractice: take one observation you have made in this course, such as a world writable file or an open port, and write it as a four part finding in under one page.",
            "practice": "Write one four part finding from an observation you made in this course: what it is, how to reproduce, why it matters, how to fix.",
            "knowledgeCheck": {
              "question": "Which OWASP Top 10:2025 category covers a server that returns detailed stack traces to users?",
              "options": [
                "A. A01 Broken Access Control",
                "B. A02 Security Misconfiguration",
                "C. A03 Software Supply Chain Failures",
                "D. A10 Mishandling of Exceptional Conditions"
              ],
              "answer": "B. A02 Security Misconfiguration.",
              "explanation": "Verbose errors are a configuration problem: the application is running in a mode that reveals internals. A10 covers failing to handle unexpected conditions safely, which is a related but different failure."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          }
        ]
      }
    ],
    "isActive": true,
    "isPublished": true,
    "contentVersion": "1.0",
    "references": []
  }
};

export const getLocalCourseContent = (slug: string): LocalCourse | null =>
  localCourseContent[slug] ?? null;

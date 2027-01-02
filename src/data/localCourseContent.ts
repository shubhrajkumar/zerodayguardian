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
            "objective": "Explain what a shell is, what a prompt is telling you, and where the commands you type actually come from.",
            "body": "A shell is a program that reads one line of text, works out what you asked for, runs another program, and prints the result. That is the whole idea. The window you type into is a terminal; the thing reading your text inside it is the shell. On Ubuntu 24.04 LTS and Debian 12 the default is bash, on macOS it is zsh, and on Windows the Git Bash that ships with Git for Windows gives you bash too.\n\nThe prompt is not decoration. It tells you who you are and where you are before you type anything. A prompt ending in $ means a normal user; a prompt ending in # means root, the account that can break the machine. Slow down every time you see #.\n\nWhen you type ls, the shell does not contain a list command. It searches the directories listed in your PATH variable for a program called ls, finds /usr/bin/ls, and runs it. Everything you type is either a program on disk or a feature built into the shell itself, which is why \"command not found\" almost always means the program is not installed or not on your PATH.\n\nArguments are the words after the command. Options start with a dash and change behaviour, so ls -l asks for the long format. Case matters: ls is not LS.\n\nPractice: run echo $SHELL to see your shell, then command -v ls to see the file that runs when you type ls, then ls -l on your home folder. Nothing you run here changes anything.",
            "practice": "Run echo $SHELL, then command -v ls, then ls -l in your home folder. Read the output and note which shell you have.",
            "knowledgeCheck": {
              "question": "Your prompt ends with # instead of $. What does that usually tell you?",
              "options": [
                "A. The shell is in a subdirectory",
                "B. You are running as root",
                "C. The previous command failed",
                "D. The terminal is read only"
              ],
              "answer": "B. You are running as root.",
              "explanation": "The trailing character is a convention: $ for a normal user, # for root. On a root prompt a single mistyped command can change or delete system files, so the habit is to notice the prompt before you type."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Absolute and relative paths",
            "slug": "absolute-and-relative-paths",
            "order": 2,
            "objective": "Tell an absolute path from a relative one, and predict where cd will take you before you press enter.",
            "body": "A path is an address, and there are two kinds. An absolute path starts at the root of the filesystem with a slash and always points to the same place: /home/asha/notes, /etc/hosts, /var/log. A relative path starts wherever you currently are: notes, ../projects, ./run.sh.\n\nFour symbols do most of the work. A single slash is the root of everything. A tilde is your home folder, so ~/notes is the same as /home/asha/notes for that user. A single dot means here, and two dots mean one folder up. That is why cd .. moves you without naming a destination: it is relative to where you already stand.\n\nThe trap for beginners is that the same short name means different files in different folders. If you run rm notes in the wrong directory, you delete a different file and the command is still perfectly valid. This is why professionals read the path out loud before running anything that changes or deletes: \"I am in /home/asha/projects, and I am about to delete build\".\n\nTwo more shortcuts are worth knowing. cd with no argument takes you home. cd - takes you back to the previous folder, which is useful when you are moving between two places.\n\nPractice: run pwd, then cd /tmp, then pwd, then cd ~, then pwd, then cd -, then pwd again. Watch the path change each time and say out loud where you are before each move.\n\nTwo habits save time here. Press Tab to complete a path instead of typing it, because the shell completes real names and you cannot mistype what you did not type. And quote any path that contains a space, since the shell splits on spaces and would otherwise treat one folder name as two arguments.",
            "practice": "Run pwd, cd /tmp, pwd, cd ~, pwd, cd -, pwd. Say where you are before each move and check that you were right.",
            "knowledgeCheck": {
              "question": "You are in /home/asha/projects and you run cd .. twice. Where are you?",
              "options": [
                "A. /home/asha/projects",
                "B. /home",
                "C. /",
                "D. /home/asha"
              ],
              "answer": "B. /home.",
              "explanation": "The first cd .. takes you from /home/asha/projects to /home/asha, and the second takes you from /home/asha to /home. Two levels up, not one."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Reading an error instead of ignoring it",
            "slug": "reading-an-error-instead-of-ignoring-it",
            "order": 3,
            "objective": "Read an error message as three pieces of information, and check whether a command actually succeeded.",
            "body": "Most beginners see an error as a wall. It is closer to a sentence with three parts: which command failed, what it was working on, and why it failed. Take this one: ls: cannot access '/etc/shadow': Permission denied. The command is ls, the target is /etc/shadow, and the reason is permission. Read it in that order and you already know what to change.\n\nThe three errors you will meet first each point at a different fix. No such file or directory means the path is wrong, usually a typo or the wrong folder, so run pwd and check. Permission denied means the path is right but your account is not allowed, so check the permissions rather than trying again harder. command not found means the program is not installed or not on your PATH, so check with command -v before you assume the command is broken.\n\nEvery command also returns a number when it finishes, called an exit code. Zero means success. Anything else means something went wrong, and the number often says what. The shell keeps the last one in $?, which is why echo $? straight after a command is a habit worth building: it tells you what really happened rather than what you hoped happened.\n\nPractice: run ls /nope, read the message in three parts, then run echo $? and note the number. Then run ls on a folder you do have and check that $? is 0.\n\nOne detail explains a lot of confusion: error messages go to a different stream from normal output, called standard error. That is why a command can print an error and still look empty when you redirect its output to a file. Adding 2> captures the errors, and 2>&1 sends both to the same place, which is a line you will see constantly in scripts.",
            "practice": "Run ls /nope and read the error in three parts, then echo $? and note the number. Repeat with a folder that exists and confirm $? is 0.",
            "knowledgeCheck": {
              "question": "A command prints nothing at all. What is the quickest way to know whether it succeeded?",
              "options": [
                "A. Run it again",
                "B. Check the exit code with echo $?",
                "C. Restart the terminal",
                "D. Look in /var/log"
              ],
              "answer": "B. Check the exit code with echo $?",
              "explanation": "Silence is not success. Many Unix commands print nothing when they work, so the exit code is the only reliable answer: 0 means success, anything else is a failure you can look up."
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
            "objective": "Read the columns of ls -l and find hidden files without being surprised by them.",
            "body": "ls on its own gives you names. ls -l gives you a row of columns that carries real information, and learning to read it is most of the way to understanding permissions. A typical row looks like this: -rw-r--r-- 1 asha asha 2148 Dec 30 10:14 notes.txt.\n\nRead it left to right. The first character is the type: a dash for a regular file, d for a directory, l for a symbolic link. The next nine characters are the permissions, in three groups of three, and the next module is entirely about those. After that comes the number of hard links, which you can ignore for now, then the owner, then the group, then the size in bytes, then the modification time, then the name.\n\nFlags combine, and the useful ones are short. -a shows files starting with a dot, which are hidden by default: configuration files in your home such as .bashrc or .zshrc live there. -h makes sizes readable as K and M instead of raw bytes. -t sorts by modification time with the newest first, which answers \"what did I just change\". -R recurses into folders, so use it with a narrow path or it will print for a long time.\n\nThese flags behave the same on Ubuntu, Debian, macOS and Git Bash, which is why they are worth learning once.\n\nPractice: run ls -la in your home folder, find one file whose name starts with a dot, and identify its owner, size and modification time from the columns.",
            "practice": "Run ls -la in your home folder. Pick one dotfile and read its owner, group, size and modification time out loud from the columns.",
            "knowledgeCheck": {
              "question": "In ls -l output, what does the first character d mean?",
              "options": [
                "A. The file is deleted",
                "B. It is a directory",
                "C. It is a device",
                "D. It is encrypted"
              ],
              "answer": "B. It is a directory.",
              "explanation": "The first character is the file type: a dash for a regular file, d for a directory, l for a symlink. The nine characters after it are the permissions, which are a separate question."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Reading rwx",
            "slug": "reading-rwx",
            "order": 2,
            "objective": "Translate any nine character permission string into what each group of accounts may do.",
            "body": "Permissions answer one question: who may do what. The nine characters in ls -l are three groups of three, in a fixed order: the owner of the file, the group that owns it, and everyone else. Each group is read, write, execute, shown as rwx or replaced by a dash when the permission is absent.\n\nSo -rw-r--r-- means the owner can read and write, the group can read, and everyone else can read. Nothing is executable. drwxr-xr-x means a directory where the owner can do everything and everyone else can read and enter it. The leading d is the type, not a permission.\n\nOn a file, execute means the file can be run as a program. On a directory, the meaning changes and beginners miss this: read means you can list the names inside, execute means you can enter it or reach a file inside by name, and write means you can create or delete entries. A directory with r but no x lets you see names and not open anything, which looks like a broken system until you know why.\n\nEach permission has a number: read is 4, write is 2, execute is 1. Add them within a group. 7 is rwx, 6 is rw-, 5 is r-x, 4 is r--, 0 is nothing. That is where chmod 755 comes from: 7 for the owner, 5 for group, 5 for others, which is rwxr-xr-x. You will see 644 on ordinary files and 600 on private ones such as keys.\n\nPractice: run ls -l on three files in your home and write the numeric form of each permission string before checking yourself against the 4-2-1 rule.",
            "practice": "Run ls -l on three files in your home. Write the numeric form of each permission string using 4-2-1, then check your arithmetic.",
            "knowledgeCheck": {
              "question": "What does a permission string of 640 allow?",
              "options": [
                "A. Owner read and write, group read, others nothing",
                "B. Everyone read and write",
                "C. Owner read only, group write",
                "D. Owner execute, group read"
              ],
              "answer": "A. Owner read and write, group read, others nothing.",
              "explanation": "6 is 4 plus 2, so read and write for the owner. 4 is read for the group. 0 is nothing for everyone else. A file with 640 is a common shape for something the owner edits and a team reads."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Owners, groups and why 777 is a finding",
            "slug": "owners-groups-and-why-777-is-a-finding",
            "order": 3,
            "objective": "Explain why a world-writable file is a security problem, and why /tmp is the exception.",
            "body": "Every file has an owner and a group, and permissions are applied against those two plus everyone else. Change the owner and you change who the permissions describe. That is why chown usually needs root: reassigning a file is a privilege decision, not a formatting one.\n\nA world-writable file, one with w in the last group, means any account on the machine can change its contents. In a home folder that is usually a mistake. In a system directory it is a real finding, because the next program that reads that file runs whatever the last writer put there. A world-writable directory is worse: anyone can create or delete entries inside it, including replacing a program with their own.\n\n/tmp is world-writable on purpose, because every program needs a place to put temporary files. It is made safe by the sticky bit, which shows as a t in place of the last x, as in drwxrwxrwt. With the sticky bit set, you may only delete files you own, even though everyone can write there. That single character is the difference between a shared workspace and a shared liability.\n\nOne honest note for Windows users: Git Bash on Windows can show and even accept chmod, but it does not change Windows permissions. Windows uses access control lists instead, visible in a file's Properties under Security, or with icacls. The rwx model in this lesson describes Linux and macOS. On Windows, read permissions in the Security tab and treat chmod as a no-op that will not protect anything.\n\nPractice: run ls -l in your home and look for any file with a w in the last group of three. If you find one, note it. Do not change it yet.",
            "practice": "Run ls -l in your home and find any file with w in the last permission group. Note it and say why it is or is not a problem there.",
            "knowledgeCheck": {
              "question": "Why is /tmp world-writable without being a security hole?",
              "options": [
                "A. It is encrypted",
                "B. It has the sticky bit set, so only owners can delete their files",
                "C. Only root can write there",
                "D. It is emptied every hour"
              ],
              "answer": "B. It has the sticky bit set, so only owners can delete their files.",
              "explanation": "The sticky bit, shown as t in the permission string, allows anyone to create files but only the owner of a file to delete it. Without it, a world-writable shared directory would let any user remove another user's files."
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
            "objective": "Read a process list and identify the process that is your own shell.",
            "body": "A program is a file on disk. A process is that program running, with its own memory, its own identity number and an owner. One program can produce many processes, which is why a browser with ten tabs shows up as a long list rather than one line.\n\nEvery process has a PID, a process identifier, which is a number the system assigns. Processes start other processes: a parent forks a child, and the child inherits the environment of the parent, including the user it runs as. That inheritance is why \"run it as administrator\" matters: a child of a privileged parent is privileged too.\n\nps aux lists every process with columns worth knowing. USER is the account that started it. PID is the identifier. %CPU and %MEM show how much it is using. STAT is the state: R means running or runnable, S means sleeping and waiting, Z means a zombie, which is a finished process whose parent has not collected its exit status yet. COMMAND is what was started, including its arguments.\n\nTwo habits follow. First, identify a process by PID, not by name, before you act on it, because names repeat. Second, note the user column before you ask \"why is this running\": a process started by root is a different question from one started by you.\n\nPractice: run ps aux and read the first five lines. Then run echo $$ to print the PID of the shell you are typing in, and find that PID in the list.",
            "practice": "Run ps aux and read five lines. Then run echo $$ and find that same PID in the process list.",
            "knowledgeCheck": {
              "question": "What is a zombie process?",
              "options": [
                "A. A process using too much memory",
                "B. A finished process whose parent has not collected its exit status",
                "C. A process started by root",
                "D. A process with no owner"
              ],
              "answer": "B. A finished process whose parent has not collected its exit status.",
              "explanation": "A zombie has finished running and released its memory, but its entry stays in the table until the parent reads the exit status. It uses almost nothing, which is why a few are normal and thousands are a bug in the parent."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Matching a listening port to a process",
            "slug": "matching-a-listening-port-to-a-process",
            "order": 2,
            "objective": "Find what is listening on a port and name the process and user behind it.",
            "body": "A port is a number a program listens on so that other machines can reach it. A scan tells you a port is open; the machine itself tells you which program opened it, and that is the question worth answering before you draw any conclusion.\n\nThe tool depends on the system, and this is one place where copying a command from another operating system wastes an hour. On Linux, ss -tulpn lists listening TCP and UDP sockets with the process attached: t for TCP, u for UDP, l for listening, n for numeric ports, p for process. On macOS, use lsof -nP -iTCP -sTCP:LISTEN. On Windows, netstat -ano lists listeners with a PID, and tasklist /FI \"PID eq 1234\" names the program behind that PID.\n\nExpect a blank in the process column on Linux for other users' services. Seeing the process name for sockets owned by another account requires elevated privileges, and that is normal, not a bug. Your own processes will show.\n\nOne distinction is worth holding onto. A listening socket is not the same as a reachable one: a firewall may block the port, or the program may be bound only to the loopback address so it is reachable from the machine itself and nowhere else. \"Listening\" answers what is running, not what the internet can see.\n\nPractice: list the listening sockets on your machine with the command for your system, pick one, and name the process. If you cannot see a process name, say why rather than guessing.",
            "practice": "List listening sockets with the command for your system (ss on Linux, lsof on macOS, netstat on Windows), pick one, and name the process behind it.",
            "knowledgeCheck": {
              "question": "You see an open port in a scan, but ss shows nothing listening on that port on the machine. What is a likely explanation?",
              "options": [
                "A. The scan was definitely wrong",
                "B. The port is open on a different machine or a firewall is answering for it",
                "C. The port is encrypted",
                "D. ss only shows UDP"
              ],
              "answer": "B. The port is open on a different machine or a firewall is answering for it.",
              "explanation": "Scans see what answers at an address. A load balancer, a proxy, or a firewall replying on behalf of a host can produce an open port with nothing listening locally. Reconcile the two views before reporting."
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
            "objective": "Find where a system keeps its logs, and read the most recent lines of a log you own.",
            "body": "Logs are the record of what happened, and every investigation starts by reading the newest entries first. Where they live depends on the system, and the honest answer is that you will rarely own the ones that matter.\n\nOn Linux, most logs sit in /var/log: syslog or messages for general events, auth.log on Debian and Ubuntu for authentication, kern.log for the kernel. Systems using systemd also keep a journal, read with journalctl, where journalctl -u ssh shows one service. On macOS the unified log is read with log show, for example log show --last 5m. On Windows, Event Viewer holds the equivalent under Windows Logs.\n\nMany of those files are readable only by root, which is correct. Do not plan on reading auth.log on a machine you do not administer. The log you actually own is your shell history: ~/.bash_history on bash, ~/.zsh_history on zsh, written as you work.\n\nReading the end of a file is the core skill. tail -n 20 file prints the last twenty lines. tail -f file follows the file and prints new lines as they arrive, which is how you watch something happen live; press Ctrl+C to stop following. head does the same at the top, and wc -l counts the lines when you want to know how big a file is before opening it.\n\nPractice: run tail -n 20 on your shell history file and read the last few commands you ran. Nothing here changes anything.\n\nLogs are also rotated, because an unbounded file fills the disk. That is why you will see names like syslog.1, syslog.2.gz and syslog.7.gz beside the live file: the newest is the plain name, older ones are numbered and often compressed. When you look for an event from last week, the answer is usually in a rotated file, not the one being written now.",
            "practice": "Run tail -n 20 on your shell history file (~/.bash_history or ~/.zsh_history) and read your last few commands.",
            "knowledgeCheck": {
              "question": "What does tail -f do that tail -n 20 does not?",
              "options": [
                "A. It prints the whole file",
                "B. It keeps the file open and prints new lines as they are added",
                "C. It deletes old lines",
                "D. It compresses the file"
              ],
              "answer": "B. It keeps the file open and prints new lines as they are added.",
              "explanation": "Following is how you watch a log during an event. It reads, it does not write, so it is safe on a live system, and Ctrl+C stops it."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Filtering with grep and counting what repeats",
            "slug": "filtering-with-grep-and-counting-what-repeats",
            "order": 2,
            "objective": "Turn a long file into one number by filtering and counting, without reading the whole thing.",
            "body": "Logs are too large to read. You filter them instead, and the two tools you need are grep and the pair sort with uniq.\n\ngrep prints the lines that match a pattern. grep error file.log shows matching lines, grep -i ignores case, grep -n adds line numbers so you can cite what you found, and grep -c prints only a count, which is usually the number you actually wanted. grep -v inverts the match, which is how you exclude noise.\n\nCounting what repeats is the step beginners skip, and it is where the answer usually hides. sort puts identical lines next to each other, uniq -c counts consecutive duplicates, and a second sort -nr orders by count with the largest first. The combination looks like a pipeline: cut out the field you care about, sort it, count it, sort the counts. That is how you answer \"which address failed the most times\" in one line instead of an hour of scrolling.\n\nA pipeline is worth reading left to right, because each stage feeds the next. If a result looks wrong, remove the last stage and look at what the previous one produced. That habit finds the mistake faster than rereading the whole command.\n\nPractice: create a small file with three lines using printf, then count one word in it with grep -c, then run the file through sort, uniq -c and sort -nr to see the counts in order.\n\nTwo cautions. grep -r searches a whole folder tree, which on a large path can take minutes and print thousands of lines, so give it a narrow path and pipe it into head while you explore. And a pattern is not the same as a word: grep admin also matches administrator, which is sometimes what you want and sometimes a wrong count, so anchor the pattern when precision matters.",
            "practice": "Create a three line file with printf (for example two lines starting GET and one starting POST), count GET with grep -c, then pipe the file through sort | uniq -c | sort -nr.",
            "knowledgeCheck": {
              "question": "What does grep -c print?",
              "options": [
                "A. The matching lines",
                "B. The number of matching lines",
                "C. The file size",
                "D. The line numbers of matches"
              ],
              "answer": "B. The number of matching lines.",
              "explanation": "The c stands for count. -n is the flag that adds line numbers, and it is the one to use when you need to cite the exact line you found."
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
            "objective": "Read an IP address, tell IPv4 from IPv6, and explain what the address identifies.",
            "body": "An IP address identifies a network interface so that packets can be delivered to it. It is not a person and it is not a device: one machine can have several addresses, and one address can be shared by thousands of machines behind a router.\n\nThe version you will meet first is IPv4, written as four numbers from 0 to 255 separated by dots, such as 192.168.1.20. Four bytes, about 4.3 billion possible values, which ran out for public use years ago. IPv6 is the replacement: 128 bits written as eight groups of hexadecimal digits, such as 2001:db8:85a3::8a2e:370:7334. The double colon means \"as many zeros as needed here\", and it may appear only once in an address.\n\nTwo addresses are special and worth memorising. 127.0.0.1 and its IPv6 equivalent ::1 mean this machine, which is why a service listening only on loopback is reachable from the machine itself and nowhere else.\n\nAn address on its own does not tell you where the machine is. It tells you which network it is on, and that is the only thing routing cares about. A device can move between countries and keep the same address, or sit in one room and change address every day.\n\nPractice: find your own address using your system's network settings, ip addr on Linux, ipconfig on Windows, or ifconfig on macOS. Write it down and decide whether it is IPv4 or IPv6 before reading on. An address can also change while the device stays exactly where it is, because leases expire and new ones get handed out.",
            "practice": "Find your own IP address (ip addr on Linux, ipconfig on Windows, ifconfig on macOS) and note whether it is IPv4 or IPv6.",
            "knowledgeCheck": {
              "question": "What does the address 127.0.0.1 mean?",
              "options": [
                "A. The router",
                "B. This machine, on loopback",
                "C. A public address",
                "D. The DNS server"
              ],
              "answer": "B. This machine, on loopback.",
              "explanation": "Loopback is a virtual interface that never leaves the machine. A service bound to 127.0.0.1 is reachable locally and invisible to the network, which is a common and deliberate choice for databases and admin panels."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Private and public ranges",
            "slug": "private-and-public-ranges",
            "order": 2,
            "objective": "Tell a private address from a public one, and explain why the difference matters.",
            "body": "Most addresses you will see on a home or office network are private, and that is deliberate. Three ranges are reserved for private use by RFC 1918: 10.0.0.0 to 10.255.255.255, 172.16.0.0 to 172.31.255.255, and 192.168.0.0 to 192.168.255.255. Any address in those ranges is not routable on the public internet, no matter what it is connected to.\n\nThe mechanism that makes this useful is network address translation, NAT. Your router holds one public address and gives every device inside a private one. When a device sends a packet out, the router rewrites the source address to its own and remembers which internal machine the reply belongs to. From outside, every device in the house looks like one address.\n\nTwo consequences follow. First, a private address tells you almost nothing about location, because everyone uses the same ranges. Second, an open port on a private address is only reachable from inside that network unless a port forward exists, which is why \"it works on my laptop\" and \"it does not work from outside\" are both true at the same time.\n\nThere is a third range worth knowing: 169.254.x.x. If a machine shows one of those, it asked for an address and got no answer, so it invented one. It is not connected properly, whatever the icon says.\n\nPractice: look at your own address and decide whether it is private or public. Then look at the gateway address in the same output and decide the same thing about it. Two houses on different streets can use the same internal address without any conflict, because neither is ever routed on the internet.",
            "practice": "Classify your own address and your gateway address as private or public using the three RFC 1918 ranges.",
            "knowledgeCheck": {
              "question": "A laptop shows the address 169.254.10.4. What does that usually mean?",
              "options": [
                "A. It has a public address",
                "B. It could not get an address from the network",
                "C. It is on a VPN",
                "D. It is using IPv6"
              ],
              "answer": "B. It could not get an address from the network.",
              "explanation": "The 169.254 range is link local: a machine assigns itself one when DHCP does not answer. It is a symptom of a connection problem, not a working configuration."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "Subnets and gateways in plain terms",
            "slug": "subnets-and-gateways-in-plain-terms",
            "order": 3,
            "objective": "Explain what a subnet mask and a default gateway do without doing binary arithmetic.",
            "body": "A subnet mask answers one question: which addresses are my neighbours, and which need to be sent somewhere else. It is written as a number like 255.255.255.0, or as a prefix length like /24, which is the same thing counted differently.\n\nThe practical reading is simple. A /24 mask means the first three numbers of an address identify the network, so 192.168.1.20 and 192.168.1.99 are neighbours and 192.168.2.20 is not. A /16 means the first two numbers identify the network. A /8 means the first one does. Your machine compares the destination with its own network using the mask, and if the destination is outside, the packet goes to the default gateway.\n\nThe default gateway is the router. It is the machine your computer hands packets to when it does not know where else to send them. When someone says \"the gateway is down\", they mean nothing can leave the network, even though local devices can still talk to each other.\n\nThis is the layer where a lot of confusing behaviour lives. Two machines on the same switch but different subnets cannot talk directly, even with a cable between them. A device that can reach the printer but not the internet has a working local network and a broken gateway. Reading the address, mask and gateway together tells you which of those two it is.\n\nPractice: from the same network output you already used, note your address, your mask and your gateway. Write one sentence saying what your mask means in plain words.",
            "practice": "Note your address, subnet mask and default gateway, then write one sentence explaining what your mask means without using binary.",
            "knowledgeCheck": {
              "question": "Your machine can reach the printer but not the internet. Which setting is the first suspect?",
              "options": [
                "A. The subnet mask",
                "B. The default gateway",
                "C. The MAC address",
                "D. The DNS suffix"
              ],
              "answer": "B. The default gateway.",
              "explanation": "Local traffic stays inside the subnet and never needs the gateway. Anything outside goes to the gateway first, so local works and internet fails when the gateway is wrong or down."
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
            "objective": "Explain what DNS is for and why every connection starts with a name lookup.",
            "body": "Humans remember names and routers deliver to numbers, so something has to translate. DNS is that something: a distributed system that maps a name like example.com to an address, and it is the first step of almost every connection you make.\n\nIt is distributed on purpose. No single machine holds the whole internet. Your resolver asks a root server where to look, the root points at the servers for the top level domain, those point at the servers for the domain itself, and one of those returns the answer. The result is cached at each step for a period set by the record, which is why a change can take time to appear everywhere and why \"it works on my phone\" is a real clue rather than an excuse.\n\nRecords come in types, and three matter for beginners. A holds an IPv4 address. AAAA holds an IPv6 address. CNAME says this name is another name, which is how a domain points at a service you do not host. Mail uses MX, and TXT records often contain the verification strings a company pasted to prove it owns the domain.\n\nTwo operational notes. Modern browsers may use encrypted DNS, so a local capture shows less than it used to. And a wrong DNS answer is a classic attack: if you can control the answer, you control where the victim connects, even though the name they typed was correct.\n\nPractice: run nslookup example.com and read the answer. Then run nslookup example.com 1.1.1.1 to ask a different resolver and compare.",
            "practice": "Run nslookup example.com, then nslookup example.com 1.1.1.1. Compare the two answers and note whether they match.",
            "knowledgeCheck": {
              "question": "What does a CNAME record do?",
              "options": [
                "A. Holds an IPv4 address",
                "B. Points one name at another name",
                "C. Stores mail servers",
                "D. Encrypts the lookup"
              ],
              "answer": "B. Points one name at another name.",
              "explanation": "A CNAME is an alias. The resolver follows it and keeps asking until it reaches a record that holds an address. It is how www points at a hosted service without you owning the address."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What a lookup asks and what happens when it fails",
            "slug": "what-a-lookup-asks-and-what-happens-when-it-fails",
            "order": 2,
            "objective": "Read a DNS answer and its failure cases, and know which failure you are looking at.",
            "body": "A lookup asks one question: what is the address for this name, for this record type. The answer comes back with a status, and the status is the useful part.\n\nA successful answer returns one or more records and a time to live, the number of seconds a resolver may keep the answer. A name that does not exist returns NXDOMAIN, which is a clear answer: this name is not registered. A name that exists but has no record of the type you asked for returns an empty answer, which is different from not existing. A resolver that cannot be reached at all returns nothing, and that is a network problem rather than a DNS problem.\n\nThose three failures look identical in a browser: the page does not load. Telling them apart takes one command. If the lookup returns NXDOMAIN, the name is wrong or the domain has expired. If it returns an address but the page still fails, DNS is fine and the problem is further along: the port, the connection, or the server. If the lookup times out, you have a network or resolver problem.\n\nThis is why \"it is always DNS\" is a joke with a real edge. A name lookup failure stops everything downstream, and it is the cheapest thing to check first.\n\nPractice: look up a name that certainly does not exist, such as thisdoesnotexist.example, and read the response. Then look up a name that does exist and compare the two outputs. Keep those two apart in your notes: NXDOMAIN is an answer, a timeout is silence.",
            "practice": "Look up thisdoesnotexist.example and read the failure, then look up a real name and compare. Say in one line which failure you saw.",
            "knowledgeCheck": {
              "question": "A lookup returns an address, but the site still will not load. What have you ruled out?",
              "options": [
                "A. Nothing",
                "B. DNS resolution",
                "C. The firewall",
                "D. The server"
              ],
              "answer": "B. DNS resolution.",
              "explanation": "If the name resolved, DNS did its job. The failure is further along: the port is blocked, the connection fails, or the server answers with an error. Each of those has a different next check."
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
            "objective": "Explain what a port is, why one address can host many services, and how to read a port number in a URL.",
            "body": "An address gets a packet to a machine. A port gets it to a program on that machine. Without ports, one address could only host one service, and every server would need a separate address for its website, its mail and its database.\n\nA port is a number from 0 to 65535. The range below 1024 is reserved for well known services and normally needs elevated privileges to bind. A few numbers are worth knowing because you will read them constantly: 22 for SSH, 53 for DNS, 80 for plain HTTP, 443 for HTTPS, 3306 for MySQL, 3389 for remote desktop on Windows. Those are conventions, not rules, and a service can be moved to any port, which is exactly why a scan does not stop at the well known list.\n\nA URL hides the port when it uses the default. https://example.com means https://example.com:443. Writing the port explicitly is a useful habit when you are testing, because it makes the connection target visible.\n\nTwo ideas are easy to mix up. A port being open means a program is listening. A port being reachable means a firewall and the network allow you to get there. A database listening on 3306 on a machine you can only reach over a private network is open and not reachable from outside, and both statements are true.\n\nPractice: run curl -v https://example.com and find the line that says which address and port it connected to. Nothing is changed by a GET request to a public page.",
            "practice": "Run curl -v https://example.com and find the address and port it connected to. Note the port number.",
            "knowledgeCheck": {
              "question": "A service listens on port 8443 instead of 443. Is that a vulnerability?",
              "options": [
                "A. Yes, ports above 1024 are insecure",
                "B. Not by itself, the port number is a convention",
                "C. Yes, HTTPS must use 443",
                "D. Only on Windows"
              ],
              "answer": "B. Not by itself, the port number is a convention.",
              "explanation": "Any service can listen on any free port. What matters is what is listening and who can reach it. A non standard port can slow down a casual scan, which is obscurity, not security."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "TCP and UDP in one page each",
            "slug": "tcp-and-udp-in-one-page-each",
            "order": 2,
            "objective": "Choose between TCP and UDP for a given job, and explain the trade in one sentence each.",
            "body": "TCP and UDP are the two ways applications send data over IP, and the difference is what each one guarantees.\n\nTCP is the careful one. Before any data moves, both sides complete a handshake: one side sends SYN, the other replies SYN-ACK, and the first sends ACK. After that, every segment is acknowledged, missing ones are resent, and the receiving side puts them back in order. That costs time and headers, and it buys reliability and ordering. The web, email, file transfer and remote shells all use TCP, because a missing byte in a document or a command is not acceptable.\n\nUDP is the fast one. There is no handshake, no acknowledgement and no ordering. A packet is sent and forgotten. That is perfect for anything where a late packet is worse than a lost one: live voice and video, DNS lookups, and online games. HTTP/3, the newest version of the web protocol, runs over QUIC, which is built on UDP and adds reliability where it wants it.\n\nThe practical consequence for security work: a TCP port scan is a conversation, while a UDP scan is guesswork with timeouts. UDP scans are slow, unreliable, and easy to misread, which is why \"no UDP results\" does not mean \"no UDP services\".\n\nPractice: run curl -v https://example.com and look for the connection line, which shows TCP being used. Then run nslookup example.com, which uses UDP, and note that nothing about the output mentions a handshake. That is also why a UDP port scan needs a long timeout before its silence means anything.",
            "practice": "Run curl -v https://example.com and note the TCP connection, then nslookup example.com for a UDP lookup. Compare what each one shows you.",
            "knowledgeCheck": {
              "question": "Why is DNS usually sent over UDP?",
              "options": [
                "A. It is encrypted",
                "B. A single small question and answer does not justify a handshake",
                "C. UDP is more reliable",
                "D. TCP cannot carry DNS"
              ],
              "answer": "B. A single small question and answer does not justify a handshake.",
              "explanation": "A lookup is one small request and one small reply. Opening a TCP connection first would roughly double the work for no benefit. DNS does fall back to TCP for large answers and for zone transfers."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What a firewall actually blocks",
            "slug": "what-a-firewall-actually-blocks",
            "order": 3,
            "objective": "Explain what a firewall decides, and why a blocked port and a closed port look different.",
            "body": "A firewall is a set of rules applied to packets, and every rule answers the same question: may this traffic pass. Rules match on address, port, protocol and direction, and the first rule that matches decides. A default deny policy means anything not explicitly allowed is dropped.\n\nThe word dropped matters. A firewall can reject traffic, which sends a refusal back, or drop it silently, which sends nothing. That is why a scan reports a port as closed when something refused and filtered when nothing answered. Both may mean the port is unusable, and only one of them tells you a firewall is in the path.\n\nFirewalls work in layers, and this is where beginners lose track. There is one on the machine itself, Windows Defender Firewall or nftables on Linux. There is one on the router at the edge of the network. Cloud providers add security groups and network policies in front of both. A port can be open on the host and still unreachable because three other layers said no.\n\nTwo habits follow. When something is unreachable, find out which layer is blocking rather than guessing, because each layer has its own place to look. And treat \"the firewall will protect it\" as a design decision to be written down, not a feeling.\n\nPractice: open your own firewall settings and note whether it is on and which applications are allowed. Do not change anything, and do not attempt to disable it. Read the rules from the top, because the first match wins and the order is the policy.",
            "practice": "Open your system firewall settings, note whether it is enabled, and read the list of allowed applications. Change nothing.",
            "knowledgeCheck": {
              "question": "A scan reports a port as filtered rather than closed. What does that suggest?",
              "options": [
                "A. The service crashed",
                "B. Something dropped the packets instead of refusing them",
                "C. The port is encrypted",
                "D. The host is down"
              ],
              "answer": "B. Something dropped the packets instead of refusing them.",
              "explanation": "Closed means the host replied with a refusal. Filtered means nothing came back, which is the signature of a firewall dropping traffic or a host that is not answering at all."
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
            "objective": "Read a raw HTTP exchange and name each part of the request and the response.",
            "body": "HTTP is a text conversation with a fixed shape, and reading one exchange teaches more than a page of description.\n\nA request has a method, a path, the protocol version, then headers, then an optional body. GET asks for a resource and should not change anything. POST submits data. PUT replaces, DELETE removes. In practice many applications use only GET and POST, which is worth noting rather than admiring. Headers carry the context: Host names the site, User-Agent names the client, Cookie carries the session, Content-Type describes the body.\n\nA response has a status code, a reason phrase, headers, then a body. The code is the part to read first. 200 means fine. 301 and 302 mean a redirect, and the Location header says where to. 401 means you are not authenticated, 403 means you are authenticated and not allowed, 404 means the path is not there, 500 means the server failed while handling a correct request. Those distinctions matter when you are testing, because 403 and 401 point at different bugs.\n\nTwo later details are worth knowing. HTTP/2 and HTTP/3 change how the bytes travel and add multiplexing, but the request and response model is the same. And every response carries headers that affect security, such as Content-Security-Policy and Strict-Transport-Security, which is a topic of its own.\n\nPractice: run curl -I https://example.com to send a HEAD request and read only the status line and headers. Then run curl -v to see the request and response in full. A HEAD request is the same as GET without the body, which makes it the cheapest way to read headers.",
            "practice": "Run curl -I https://example.com and read the status line and headers, then curl -v for the full exchange.",
            "knowledgeCheck": {
              "question": "What is the difference between 401 and 403?",
              "options": [
                "A. Nothing, they are the same",
                "B. 401 means not authenticated, 403 means authenticated but not allowed",
                "C. 401 is a server error, 403 is a client error",
                "D. 403 means the page is missing"
              ],
              "answer": "B. 401 means not authenticated, 403 means authenticated but not allowed.",
              "explanation": "The distinction points at different fixes. A 401 means the request carried no valid session, so the answer is to log in. A 403 means the identity is known and the permission is missing, which is where access control bugs live."
            },
            "estimatedMinutes": 20,
            "contentVersion": "1.0",
            "reviewedAt": null,
            "reviewedBy": "",
            "references": []
          },
          {
            "title": "What TLS protects and what it does not",
            "slug": "what-tls-protects-and-what-it-does-not",
            "order": 2,
            "objective": "State what TLS guarantees, what it leaves visible, and why the padlock is not a safety rating.",
            "body": "TLS turns a plain connection into an encrypted one and proves who is on the other end. That is two guarantees, and both matter.\n\nThe encryption part protects what is said: request paths, headers, cookies and bodies are unreadable to anyone watching the wire. The identity part uses certificates: the server presents a certificate, the client checks that it chains to a trusted authority and that the name matches the one requested. Current practice is TLS 1.3, defined in RFC 8446, with older versions deprecated.\n\nWhat TLS does not do is just as important. It does not hide the address you connected to, the port, the timing, or roughly how much data moved. In most connections the requested server name is visible in the clear during the handshake, because the client has to say which site it wants before encryption starts. It does not prove the site is honest: a phishing site with a valid certificate is still a phishing site, and the padlock means the connection is private, not that the owner is trustworthy.\n\nFor defenders this sets the boundary of what a packet capture can tell you. You can see that a host contacted a domain at 3am for four minutes and moved two megabytes. You cannot see what was said. Reporting the second as if you had seen the first is how investigations go wrong.\n\nPractice: open any site in a browser, click the padlock and open the certificate details. Note the issuer, the validity dates and the name it is valid for.",
            "practice": "Open a site's certificate details in your browser and note the issuer, the validity dates and the exact name it covers.",
            "knowledgeCheck": {
              "question": "A site has a valid certificate and a padlock. What does that prove?",
              "options": [
                "A. The site is trustworthy",
                "B. The connection is encrypted and the server controls the certificate",
                "C. The site has no malware",
                "D. The owner is verified as a company"
              ],
              "answer": "B. The connection is encrypted and the server controls the certificate.",
              "explanation": "A certificate proves control of a name, nothing more. Phishing sites routinely have valid certificates, and domain validated certificates do not verify a business at all."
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

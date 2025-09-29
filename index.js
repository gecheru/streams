const fs = require("fs"); 
const { Transform } = require("stream"); 
// Укажите путь к входному файлу как аргумент 
const inputFile = process.argv[2]; 
if (!inputFile) { 
 console.error("Пожалуйста, укажите путь к входному файлу.");  process.exit(1); 
} 
// Трансформирующий поток 
class TextProcessor extends Transform { 
  constructor() { 
    super({ readableObjectMode: true, writableObjectMode: true });
    this.buffer = ''
    this.wordsMap = {}
  }

  __addWord(word) {
    const clearWord = word.replace(/[^a-z]/gi, '')

    if (clearWord) {
     this.wordsMap[clearWord] = (this.wordsMap[clearWord] || 0) + 1
    }
  }

  _transform(chunk, encoding, callback) { 
    // Ваш код здесь 
    this.buffer += chunk.toString()
    const parts = this.buffer.split(/\s+/)

    this.buffer = parts.pop() || ''

    for (const part of parts) {
      this.__addWord(part)
    }
    callback(); 
  } 

  _flush(callback) { 
    // Ваш код здесь 
    if (this.buffer) {
      this.__addWord(this.buffer)
    }

    const sortedWords = Object.keys(this.wordsMap).sort()
    const vector = sortedWords.map(word => this.wordsMap[word])
    this.push(JSON.stringify(vector))
    callback(); 
  } 
} 
// Чтение, обработка и запись 
fs.createReadStream(inputFile, { encoding: "utf-8" })
  .pipe(new TextProcessor()) 
  .pipe(fs.createWriteStream("output_vector.json"));
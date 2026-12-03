import express from "express"
const app = express()
import cors from "cors"
import bodyParser from "body-parser"
import { PythonShell } from "python-shell"

app.use(bodyParser.urlencoded({extended: true, limit: "10mb"}))

app.use(express.text({type: "/*", limit: "10mb"}))

app.use(express.json({type: "/*", limit: "10mb"}))

app.listen(5000, () => {console.log("Listening on port 5000!")})


// Why did adding Type object work here?
const options: object = {args: `
        こんにちは！いい天気ですよ！ 私はカナダ人です。日本語や、猫や、アニメや、言葉を勉強のが大好きですよ。 五年間ゆっくり日本語を勉強したりしなかったりです。日本が愛してる。
    `}

PythonShell.run("./jp-parsing.py", options).then((data) => {
    //console.log(data)

    
})
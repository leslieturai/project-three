import express from "express"
const app = express()
import cors from "cors"
import bodyParser from "body-parser"
import { PythonShell } from "python-shell"
import { create } from "node:domain"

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
    /*src: https://medium.com/@vasanthank29/running-typescript-natively-in-node-js-03850cd5440a */
    let tempArray: (PartOfSpeech)[] = []
    class PartOfSpeech {
        #part: string;
        #type: string;
        #frequency: string;
        
        constructor (part: string, type: string, frequency: string) {
            this.#part = part,
            this.#type = type,
            this.#frequency = frequency
        }

        read(): (string)[] {
            return [this.#part, this.#type, this.#frequency]
        }
    }

    // Parse Python data, create POS data
    function createData (msg_arg: (string)[]) {
        for (let i = 0; i < msg_arg.length; i++) {
            tempArray.push(
                new PartOfSpeech(
                    msg_arg[i].slice(0, msg_arg[i].search(/\(/)), // Space from start to first parenthesis
                    msg_arg[i].slice(
                        msg_arg[i].search(/\('/) + 2,   // Space from first parenthesis to final parenthesis of first pair and comma
                        msg_arg[i].search(/\',/),
                    ),
                    "0"
                )
            )
        }
    }
    
    function getWordCount (msg_arg: (PartOfSpeech)[]) {
        // Spaces, punctuation, particles
        let exclusions = ["空白", "補助記号", "助詞"]

        return msg_arg.filter(e => e.read()[1] !== exclusions[0] && e.read()[1] !== exclusions[1] && e.read()[1] !== exclusions[2]).length
    }

    function getPartFrequency(msg_arg: (PartOfSpeech)[], part_arg: string, order: string) {


        let targetType: string = ""

        switch (part_arg) {
            case "Noun":
                targetType = "名詞"
                break
            case "Particle": 
                targetType = "助詞"
                break
            case "Verb":
                targetType = "動詞"
                break
            case "Infl/aux":
                targetType = "助動詞"
                break
            case "Adverb": 
                targetType = "副詞"
                break
            case "Adjective":
                targetType = "形容詞"
                break
        }

        
    }



    createData(data)
    


})
import express from "express"
import cors from "cors"
import bodyParser from "body-parser"
import { PythonShell } from "python-shell"

import connection from "./db.ts"

const db = connection

const app = express()

app.use(cors())


// Why did adding this fix the POST request???
app.use(bodyParser.json());

app.use(bodyParser.urlencoded({extended: true, limit: "10mb"}))

app.use(express.text({type: "/*", limit: "10mb"}))

app.use(express.json({type: "/*", limit: "10mb"}))


/* app.get("/api", (req, res) => {
    console.log("Request received!")
}) */

// Request for getting dashboard prompts
app.get("/dashboard", (req, res) => {
    console.log("Dashboard req received!")
    db.query(`WITH group1 AS (
                SELECT 
                PROMPTS.prompt_id, PROMPTS.prompt_name, PROMPTS.prompt_difficulty, PROMPTS.date_created
                FROM PROMPTS INNER JOIN
                ITERATIONS ON ITERATIONS.prompt_id=Prompts.prompt_id
                ),
                group2 AS (
                SELECT DISTINCT ITERATIONS.prompt_id, COUNT(ITERATIONS.prompt_id) AS "iterations" FROM ITERATIONS 
                GROUP BY ITERATIONS.prompt_id
                )
                SELECT * FROM group1 
                JOIN group2 ON group1.prompt_id=group2.prompt_id
                GROUP BY group1.prompt_id`, (err, db_res: any) => {
        if (err) return console.log(err)
        console.log(db_res)
        res.send(db_res)
    })
})


// Request for relevant prompt-page prompt
app.get("/get-prompt/:id", (req, res) => {
    let tempId = req.params.id.split(":")[1] 

    db.query(`WITH group1 AS 
        ( SELECT * FROM PROMPTS WHERE prompt_id = ${tempId} ), 
         group2 AS ( SELECT COUNT(prompt_id) AS "iterations" FROM ITERATIONS WHERE prompt_id = ${tempId}) 
         SELECT * FROM group1, group2;`,  
        (err, db_res) => {
        if (err) return console.log(err)
        
        console.log(db_res) 
        res.send(db_res)
    })
})

// Request for relevant iterations
app.get("/get-iterations/:id", (req, res) => {
    let tempId = req.params.id.split(":")[1]

    db.query(`
            SELECT * FROM ITERATIONS WHERE prompt_id = ${tempId}
        `, (err, db_res) => {
        if (err) return console.log(err)

        console.log(db_res)
        res.send(db_res)
    })
})

app.get("/get-stats/:id", (req, res) => {
    let tempId = req.params.id.split(":")[1]
    let tempOptions: object;
    db.query("SELECT content FROM ITERATIONS WHERE iter_id = " + JSON.stringify(tempId), (err, db_res: any) => {
    //console.log(db_res[0].content)
    tempOptions = {args: db_res[0].content}
          PythonShell.run("./jp-parsing.py", tempOptions).then((data) => {
                //console.log(data)
                let tempArray: (Word)[] = []
                class Word {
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

                // Parse Python data, create Part of Speech data
                function createData (msg_arg: (string)[]) {
                    for (let i = 0; i < msg_arg.length; i++) {
                       tempArray.push(
                         new Word(
                            msg_arg[i].slice(0, msg_arg[i].search(/\(/)),
                            msg_arg[i].slice(
                                msg_arg[i].search(/\('/) + 2,   // Space from first parenthesis to final parenthesis of first pair and comma
                                msg_arg[i].search(/\',/),
                            ),
                            "0"
                         )
                       )
                    }
                }

                createData(data)

                function getWordCount (msg_arg: (Word)[]) {
                    // Spaces, punctuation, particles
                    let exclusions = ["空白", "補助記号", "助詞"]

                    return msg_arg.filter(e => e.read()[1] !== exclusions[0] && e.read()[1] !== exclusions[1] && e.read()[1] !== exclusions[2]).length
                }

                function getPartFrequency(msg_arg: (Word)[], part_arg: string, order: string) {
                    // Map to erase duplicates, measure frequency
                    let tempMap = msg_arg.reduce((acc, e) => acc.set(e.read()[0], (acc.get(e.read()[0]) || 0) + 1), new Map())
                    // Map to store same parts, but store each type
                    // Parts of speech are keys for types (here) and frequency (above) like they're tables
                    let typeArray = msg_arg.reduce((acc, e) => acc.set(e.read()[0], e.read()[1]), new Map())

                    //console.log(typeArray)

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

                    // Get queried typed parts
                    function queryParts () {
                        let tempQuery: (any)[] = []

                        for (let [key, value] of typeArray.entries()) {
                            if (value === targetType) {
                                tempQuery.push(key)
                            }
                        }
                        return tempQuery
                    }

                    function findMatchingParts () {
                        let tempParts = queryParts()
                        let target = 0
                        let matchedParts: (any)[] = []

                        if (order === "Count") {
                            matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j)))
                            return matchedParts.length // Shouldn't this include the frequency of each POS, too?
                        } else if (order === "Most common" || order === "Least common") {
                            matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j))).sort((a, b) => {return b[1] - a[1]})
                            if (order === "Most common") return matchedParts[0]
                            if (order === "Least common") return matchedParts[matchedParts.length - 1]
                        }  else {
                            // Wtf does this do again?
                            matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j))).sort((a, b) => {return b[1] - a[1]}).filter(k => k[1] !== 1).filter((l, i) => {
                                if (i === 0) {
                                    target = l[1]
                                } 
                                
                                if (l[1] < target) {
                                    console.log("Ending...")
                                    return
                                } else if (l[1] == target) {
                                    return l
                                }
                            })
                            return matchedParts
                        }
                    }
                    return findMatchingParts()
                }

                //let wordCount = getWordCount(tempArray)
                //let frequency = getPartFrequency(tempArray , "Particle", "Most common")
                
                

        })
    })


})


app.post("/prompt-post", (req, res) => {
    console.log(req)
})

app.post("/iter-post", (req, res) => {
    console.log(req.body)
    let tempDate = new Date() // Why does JSON.stringify work here? 
    db.query(`INSERT INTO ITERATIONS (date_created, prompt_id, content) VALUES ("2026-12-16 01:50:10", ${JSON.stringify(req.body.prompt_id)}, ${JSON.stringify(req.body.content)});`, 
        (err, db_res) => {
            if (err) return console.log(err)
            console.log(db_res)
            res.send({status: "success!"})
    })

})


app.listen(5000, () => {console.log("Listening on port 5000!")}) 

// Why did adding Type object work here?
const options: object = {args: `
        こんにちは！いい天気ですよ！ 私はカナダ人です。日本語や、猫や、アニメや、言葉を勉強のが大好きですよ。 五年間ゆっくり日本語を勉強したりしなかったりです。日本が愛してる。
    `}


/* db.query("SELECT * FROM prompts", (err, res) => {
    if (err) return console.log(err)
    console.log(res)
}) */

    
/* PythonShell.run("./jp-parsing.py", options).then((data) => {
    //console.log(data)
    //src: https://medium.com/@vasanthank29/running-typescript-natively-in-node-js-03850cd5440a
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

    // Parse Python data, create Part of Speech data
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
        // Map to erase duplicates, measure frequency
        let tempMap = msg_arg.reduce((acc, e) => acc.set(e.read()[0], (acc.get(e.read()[0]) || 0) + 1), new Map())
        // Map to store same parts, but store each type
        // Parts of speech are keys for types (here) and frequency (above) like they're tables
        let typeArray = msg_arg.reduce((acc, e) => acc.set(e.read()[0], e.read()[1]), new Map())

        //console.log(typeArray)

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

        // Get queried typed parts
        function queryParts () {
            let tempQuery: (any)[] = []

            for (let [key, value] of typeArray.entries()) {
                if (value === targetType) {
                    tempQuery.push(key)
                }
            }
            return tempQuery
        }

        function findMatchingParts () {
            let tempParts = queryParts()
            let target = 0
            let matchedParts: (any)[] = []

            if (order === "Count") {
                matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j)))
                return matchedParts.length // Shouldn't this include the frequency of each POS, too?
            } else if (order === "Most common" || order === "Least common") {
                matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j))).sort((a, b) => {return b[1] - a[1]})
                if (order === "Most common") return matchedParts[0]
                if (order === "Least common") return matchedParts[matchedParts.length - 1]
            }  else {
                // Wtf does this do again?
                matchedParts = [...tempMap].filter(e => tempParts.some(j => e[0].includes(j))).sort((a, b) => {return b[1] - a[1]}).filter(k => k[1] !== 1).filter((l, i) => {
                    if (i === 0) {
                        target = l[1]
                    } 
                    
                    if (l[1] < target) {
                        console.log("Ending...")
                        return
                    } else if (l[1] == target) {
                        return l
                    }
                })
                return matchedParts
            }
        }
        return findMatchingParts()
    }

    createData (data)

   let test = getPartFrequency (tempArray, "Noun", "Least common")
    console.log(test)
    


}) */
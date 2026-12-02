import express from "express"
const app = express()
import cors from "cors"
import bodyParser from "body-parser"
import { PythonShell } from "python-shell"

app.use(bodyParser.urlencoded({extended: true, limit: "10mb"}))

app.use(express.text({type: "/*", limit: "10mb"}))

app.use(express.json({type: "/*", limit: "10mb"}))

app.listen(5000, () => {console.log("Listening on port 5000!")})


const express = require("express")
const app = express()
const cors = require("cors")
const bodyParser = require("body-parser")
const { PythonShell } = require("python-shell")

app.use(bodyParser.urlencoded({extended: "true", limit: "10mb"}))

app.use(express.text({type: "/*", limit: "10mb"}))

app.use(express.json({type: "/*", limit: "10mb"}))


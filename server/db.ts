
import mysql from "mysql2"

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "329070023",
    database: "test",
    allowPublicKeyRetrieval: true
})

connection.connect((err) => {
    if (err) {
        console.error("Error connecting to MySQL:" + err)
        return
    }
    console.log("Connected to MySQL DB!")
})

export default connection;
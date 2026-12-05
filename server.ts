import express from "express";

const app = express();
app.use(express.json()); // lets us read JSON bodies (needed from step 2)

// middle ware -> secuirty manege 1->2 ( next () )
app.get('/home', (req, res) => {
    res.status(200).send("Hello this is instance of EC2");
});

app.listen(3000, () => console.log("Server on http://localhost:3000"));


// process.env || env-> keys , essesntial data woh lata apne file safety env gitignore 
// push krdete , keys expose nhi hota hai 

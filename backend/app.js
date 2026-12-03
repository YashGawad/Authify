const express = require('express');

const app = express();

app.use("/",(req,res,next)=>{
    res.send("Hello World");
})

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
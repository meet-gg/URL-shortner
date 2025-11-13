import express from 'express';
const app = express();
const port = process.env.PORT || 8000

app.use(express.json())

app.get("/",(req,res)=>{
    return res.json("Server up and running");
})

import userRoute from "./routes/user.routes.js"

app.use("/user",userRoute);
app.use(userRoute)

app.listen(port,()=>{
    console.log("🚀 server started on port :",port);
})
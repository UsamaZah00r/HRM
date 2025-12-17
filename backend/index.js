import {app} from "./app.js"
import dotenv from 'dotenv';
dotenv.config();//will start auto



app.listen(process.env.PORT ,()=>{
    console.log(`App is running on port:${process.env.PORT}`);
    
})



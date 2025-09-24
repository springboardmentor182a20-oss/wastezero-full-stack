import mongoose from "mongoose"

const ApplicationSchema = new mongoose.Schema({
    user : {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    content:{
        type:String,
        required:true
    },
    skills:[{type:String,required:true}],
    viewed:{type:Boolean, default:false},
    accepted:{type:Boolean, default:false}
},
{timestamps:true})

export default mongoose.model("Applications",ApplicationSchema)
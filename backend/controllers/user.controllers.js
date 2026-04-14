import geminiResponse from "../gemini.js";
import User from "../models/user.model.js";
import uploadOnCloudinary from "../config/cloudinary.js";
import moment from 'moment'; 

export const getCurrentUser = async(req, res) => {
    try{
        const userId = req.userId;
        const user = await User.findById(userId).select("-password");

        if(!user) return res.status(404).json({message: "User not found"});

        return res.status(200).json(user);
    }
    catch(err) {
        return res.status(400).json({message: "current user Error"});
    }
}

export const updateAssistant = async(req, res) => {
    try{
        const {assistantName, imageUrl} = req.body;
        let assistantImage;
        if(req.file){
            assistantImage = await uploadOnCloudinary(req.file.path);
        }
        else{
            assistantImage = imageUrl;
        }

        const user = await User.findByIdAndUpdate(req.userId, {
            assistantName, assistantImage
        }, {new: true}).select("-password");
        
        return res.status(200).json(user);
    }
    catch(err){
        return res.status(400).json({message: "UpdateAssistant Error"});
    }
}

export const askAssistant = async (req, res) => {
    try{
        const {command} = req.body;
        const user = await User.findById(req.userId);
        user.history.push(command);
        await user.save();
        const userName = user.name;
        const assistantName = user.assistantName;
        const result = await geminiResponse(command, assistantName, userName);

        const jsonMatch = result.match(/{[\s\S]*}/);
        if(!jsonMatch){
            return res.status(400).json({response : "Sorry, I didn't understand that command."});
        }
        const geminiResult   = JSON.parse(jsonMatch[0]);
        const type = geminiResult.type;

        switch(type){
            case 'get-date': 
                return res.json({
                    type,
                    userInput: geminiResult.userInput,
                    response: `current date is ${moment().format("YYYY-MM-DD")}`
                });
            case 'get-time':
                return res.json({
                    type,
                    userInput: geminiResult.userInput,
                    response: `current time is ${moment().format("hh:mm A")}`
                });
            case 'get-day':
                return res.json({
                    type,
                    userInput: geminiResult.userInput,
                    response: `current day is ${moment().format("dddd")}`
                });
            case 'get-month':
                return res.json({
                    type,
                    userInput: geminiResult.userInput,
                    response: `current month is ${moment().format("MMMM")}`
                });
            case 'google-search':
            case 'youtube-search':
            case 'youtube-play':
            case 'general':
            case 'calculator-open':
            case 'instagram-open':
            case 'facebook-open':
            case 'weather-show':
                return res.json({
                    type,
                    userInput: geminiResult.userInput,
                    response: geminiResult.response,
                });
            
            default:
                return res.status(400).json({response : "Sorry, I didn't understand that command."})
        }
    }
    catch(err){
        return res.status(500).json({response : "ask Assistant error!"});
    }
}
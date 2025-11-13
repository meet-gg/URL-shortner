import { usersTable,urlsTable } from "../module/schema.js";
import {db} from '../db/index.js'
import { eq } from "drizzle-orm";
import { signUpPostRequestBodySchema,loginPostRequestBodySchema, urlShortenBodeSchema } from "../validation/request.validation.js";
import { z } from "zod";
import { hashPassword } from "../utils/hashpassword.js";
import { getUserByEmail } from "../services/user.service.js";
import { createHmac, randomBytes } from "crypto";
import {nanoid} from 'nanoid'
import jwt from "jsonwebtoken";
/**
 * 
 * @param {Request} req 
 * @param {Response} res 
 * @returns 
 */

export const signUp = async (req,res) => {

   try {
     const validation = await signUpPostRequestBodySchema.safeParseAsync(req.body)
 
     if(validation.error){
         return res.status(400).json({error : z.treeifyError(validation.error)})
     }
 
     const {firstname, lastname,email,password} = validation.data;
 
     const existingUser = await getUserByEmail(email);
     if(existingUser){
         return res.status(400).json({message : `user alreay occur with email ${email}`})
     }
 
     const { hashedPassword, salt } = hashPassword(password);
 
     const [user] = await db.insert(usersTable).values({
         email,
         firstname,
         lastname,
         password:hashedPassword,
         salt
     }).returning({
         id:usersTable.id
     })
 
     return res.status(201).json({message : "sucess",data : { userId : user.id}})
   } catch (error) {
     return res.status(500).json({message:"Internal server error in SignUp",error:error.message})
   }
}

export const login = async (req,res)=>{
 
    try {
        const validation = await loginPostRequestBodySchema.safeParseAsync(req.body);
    
        if(validation.error){
            return res.status(400).json({error : z.treeifyError(validation.error)})
        }
    
        const {email,password} = validation.data;
        const existingUser  = await getUserByEmail(email);
        if(!existingUser){
            return res.status(400)
            .json({error:`user with ${email} does not exist`})
        }
        const hasedPassword = createHmac('sha256',existingUser.salt)
        .update(password)
        .digest('hex');
        if(hasedPassword !== existingUser.password){
            return res.status(400)
            .json({error:`invalid credentials`})
        }
        const payload = {
            id:existingUser.id,
            email:existingUser.email,
        }
    
        const token = jwt.sign(payload,process.env.JWT_SECRET,{
            expiresIn:'1h',
        });
    
        return res.status(200).json({status:'sucess',token});
    } catch (error) {
        return res.status(500).json({message:"Internal server error in login",error:error.message})
    }
}

export const shorten = async (req,res)=>{
    try {
        const validation = await urlShortenBodeSchema.safeParseAsync(req.body);
    
        if(validation.error){
            return res.status(400).json({error : z.treeifyError(validation.error)})
        }
    
        const {url,code} = validation.data;
        const urlcode = code ?? nanoid(6);
    
        const [result] = await db.insert(urlsTable).values({
            targetUrl:url,
            code:urlcode,
            userId:req.user.id
        }).returning({
            id:urlsTable.id,
            code : urlsTable.code,
            targetUrl:urlsTable.targetUrl
        })  
    
        return res.status(201).json({id:result.id,code:result.code,targetUrl:result.targetUrl})
    } catch (error) {
        return res.status(500).json({message:"Internal server error in create shorten URL",error:error.message})
    }
}

export const redirection = async (req,res)=>{
    try {
        const redirectCode = req.params.shortCode;
        const [url] = await db.select({
            targetUrl:urlsTable.targetUrl
        })
        .from(urlsTable)
        .where(eq(urlsTable.code,redirectCode));
    
        if(!url){
            return res.status(404).json({error:"Invalid URL"})
        }
        return res.redirect(url.targetUrl);
    } catch (error) {
        return res.status(500).json({message:"Internal server error in redirect",error:error.message})
    }
}

export const getUserUrls = async (req,res)=>{
    try {
        const userId = req.user.id;
        const urls = await db.select({
            id: urlsTable.id,
            targetUrl: urlsTable.targetUrl,
            code: urlsTable.code,
        }).from(urlsTable)
        .where(eq(urlsTable.userId,userId));
        
        if(urls.length === 0){
            return res.status(404).json({error:"No URLs found for this user"});
        }
        return res.status(200).json({urls});
    } catch (error) {
        return res.status(500).json({message:"Internal server error in Urls GET",error:error.message})
    }
}

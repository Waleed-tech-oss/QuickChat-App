import jwt from 'jsonwebtoken';


//function to generate tokefor a user
export const generateToken = (userId) => {
  const token =  jwt.sign({userId}, process.env.JWT_SECRET);
  return token;
};
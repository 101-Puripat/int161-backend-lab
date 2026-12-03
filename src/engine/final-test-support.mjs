export const makeFinalFixtures=prisma=>({
 create:data=>prisma.products.create({data}),
 get:id=>prisma.products.findUnique({where:{id}}),
 async remove(id){try{await prisma.products.delete({where:{id}});}catch(e){if(e.code!=='P2025')throw e;}}
});
export const makeFinalErrorProbe=handler=>async error=>{
 let status=200,body,sent=false;
 const res={headersSent:false,status(code){status=code;return this;},json(value){body=value;sent=true;return this;}};
 await handler(error,{},res,e=>{throw e;});
 if(!sent)throw new Error('errorHandler did not send JSON');
 return {status,body};
};

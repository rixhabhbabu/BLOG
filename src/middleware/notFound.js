const notFound = function(req,res,next){
    res.status(404).render('errors/404.ejs')
}

export default notFound
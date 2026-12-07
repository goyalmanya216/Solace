var express = require("express");

let app = express();//returns an object : app
app.use(express.json());
//to start Server
app.listen(2106, function () {
    console.log("Server Started...");
})


require("dotenv").config();

let fileuploader = require("express-fileupload");
app.use(fileuploader());

//=================Cloudinary====================
var cloudinary = require("cloudinary").v2;
require("dotenv").config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY
});

//========================SQL===============================================
let mysql = require("mysql2");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

let mysqlCon = mysql.createConnection({ uri: process.env.AIVEN_URL, dateStrings: true });

mysqlCon.connect(function (err) {
    if (err == null)
        console.log("AIVen Connected SUccessfullyy!!!!");
    else
        console.log("XXXXXXX " + err.message + " XXXXXXXXX");
})


//=======================APIs==========================

app.get("/", function (req, resp) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/index.html";
    resp.sendFile(path);
})

app.get("/ngo-register", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/ngo-register.html";
    respObj.sendFile(path);
})

app.get("/donor-register", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/donor-register.html";
    respObj.sendFile(path);
})

app.get("/needy-register", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/needy-register.html";
    respObj.sendFile(path);
})

app.get("/avail_medicine", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/avail_medicine.html";
    respObj.sendFile(path);
})

app.get("/avail_equipment", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/avail_equipment.html";
    respObj.sendFile(path);
})

app.get("/users-master", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/users-master.html";
    respObj.sendFile(path);
})

app.get("/ngo-control", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/ngos-control-panel.html";
    respObj.sendFile(path);
})

app.get("/donor-dash", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/donor-dash.html";
    respObj.sendFile(path);
})

app.get("/needy-dash", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/needy-dash.html";
    respObj.sendFile(path);
})

app.get("/ngo-dash", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/ngo-dash.html";
    respObj.sendFile(path);
})

app.get("/med-manager", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/med-manager.html";
    respObj.sendFile(path);
})

app.get("/equip-manager", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/equip-manager.html";
    respObj.sendFile(path);
})

app.get("/search-equipment", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/search-equipment.html";
    respObj.sendFile(path);
})

app.get("/search-med", function (reqObj, respObj) {
    //__dirname, __filename are  global variables
    let path = __dirname + "/public/search-med.html";
    respObj.sendFile(path);
})


const path = require("path");
app.use(express.static(path.join(__dirname, "public")));


//====================URL Handlers===============================================

//==============signup page===============================


app.post("/avl", function (req, resp) {
    let emailid = req.body.xEmail;
    mysqlCon.query("select * from users where emailid=?", [emailid], function (err, table) {
        if (err == null) {
            console.log(table)
            if (table.length == 1)
                resp.send("Email ID Already Taken");
            else
                resp.send("Its Available... Congrats");
        }
        else
            resp.send(err.message);
    })

})

app.post("/SignupNow", function (req, resp) {

    console.log("form acessed", req.body);
    let email = req.body.xEmail;
    let pwd = req.body.xPwd;
    let user = req.body.xUser;

    mysqlCon.query("insert into users values(?,?,?,1)", [email, pwd, user], function (err) {
        if (err == null)
            resp.send("Record Saved Successfullyy");
        else
            resp.send(err.message);
    });
});



//===============LOGIN================================

app.post("/LoginNow", function (req, resp) {

    console.log("Logged In", req.body);

    let emailid = req.body.xEmail;
    let pwd = req.body.xPwd;
    //let user = req.body.xUser;

    mysqlCon.query("select * from users where emailid=? and pwd=? and status=1", [emailid, pwd], function (err, table) {
        if (err == null) {
            console.log(table);
            if (table.length == 1) {
                resp.send(table[0].utype);//will send user type to login so respective dashboard could be opened
            }
            else
                resp.send("Invalid email id or password");
        }
        else
            resp.send(err.message);
    })
})



//===============NGO===================================



app.post("/SignupNgo", async function (req, resp) {

    console.log("form acessed", req.body.nEmail);

    let myUrl = "nopic.jpg";

    if (req.files != null) {
        let filename = req.files.nImage.name;
        let fullPath = __dirname + "/uploads/" + filename;
        await req.files.nImage.mv(fullPath);

        //uploading on cloud
        await cloudinary.uploader.upload(fullPath).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
            console.log("Pic Uploaded Successssfullyy :" + myUrl);
        });

    }
    else
        console.log("NO pic");

    let NgoEmail = req.body.nEmail;
    let NgoName = req.body.nName;
    let NgoReg = req.body.nReg;
    let NgoType = req.body.nType;
    let NgoAdd = req.body.nAdd;
    let NgoCity = req.body.nCity;
    let NgoPres = req.body.nPres;
    let NgoCon = req.body.nCon;
    let NgoWeb = req.body.nWeb;
    mysqlCon.query("insert into Ngo values(?,?,?,?,?,?,?,?,?,?)", [NgoEmail, NgoName, NgoReg, NgoType, NgoAdd, NgoCity, NgoPres, NgoCon, NgoWeb, myUrl],
        function (err) {
            if (err == null)
                resp.send("Record Saved Successfullyy");
            else
                resp.send(err.message);
        });

});

app.post("/fetchNgoRecord", (req, resp) => {
    let emailid = req.body.emailidNgo;
    mysqlCon.query("select * from Ngo where nemail=?", [emailid], function (err, table) {
        if (err == null) {
            console.log(table)
            if (table.length == 1)
                resp.send(table[0]);
            else
                resp.send("Invalid Id");
        }
        else
            resp.send(err.message);
    })
})

app.post("/NgoUpdate", async function (req, resp) {

    console.log("updation");

    let NgoEmail = req.body.nEmail;
    let NgoName = req.body.nName;
    let NgoReg = req.body.nReg;
    let NgoType = req.body.nType;
    let NgoAdd = req.body.nAdd;
    let NgoCity = req.body.nCity;
    let NgoPres = req.body.nPres;
    let NgoCon = req.body.nCon;
    let NgoWeb = req.body.nWeb;
    let myURL = req.body.nImage;
    if (req.files != null) {
        let filename = req.files.nImage.name;
        let fullPath = __dirname + "/uploads/" + filename;
        await req.files.nImage.mv(fullPath);

        //uploading on cloud
        await cloudinary.uploader.upload(fullPath).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
            console.log("Pic Uploaded Successssfullyy :" + myUrl);
        });
    }

    mysqlCon.query("update Ngo set nName=?,nRegNo=?,ntype=?,nAddress=?,nCity=?,nPresident=?,nContact=?,nWebsite=?,nURL=? WHERE nemail = ?", [NgoName, NgoReg, NgoType, NgoAdd, NgoCity, NgoPres, NgoCon, NgoWeb, myUrl, NgoEmail], function (err) {
        if (err == null)
            resp.send("Record Updated Successfully");
        else
            resp.send(err.message);

    })
})

//==========================search-equipment && search-med=========================

app.get("/get-categories", (req, resp) => {

    mysqlCon.query("select distinct category from equipments", function (err, table) {
        if (err == null)
            resp.send(table);
        else
            resp.send(err.message);
    })
})

app.get("/get-cities", (req, resp) => {

    mysqlCon.query("select distinct dDistrict from Donor", function (err, table) {
        if (err == null)
            resp.send(table);
        else
            resp.send(err.message);
    })
})

/*
app.post("/doShow", function (req, resp) {
    mysqlCon.query("Select * from equipments", function (err, result) {
        if (err == null) {
            resp.send(result);
        }
        else
            resp.send(err.message);

    })
})
    */

app.get("/fetchDetail", (req, resp) => {

    mysqlCon.query("select * from Donor where demail=?", [req.query.wantedEmailid], function (err, table) {
        if (err == null)
            resp.send(table);
        else
            resp.send(err.message);
    })
})

app.get("/findEq", (req, resp) => {

    let city = req.query.txtcity;
    let cate = req.query.txtcategory;

    let query = "SELECT Donor.demail,equipments.category,equipments.picurl FROM Donor INNER JOIN equipments ON Donor.demail = equipments.emailid WHERE Donor.dDistrict=? AND equipments.category=?"; mysqlCon.query(query, [city, cate], function (err, rows) {

        if (err) {
            resp.status(500).send(err.message);
            return;
        }
        resp.send(rows);
    })
})

app.get("/findMed", (req, resp) => {

    let city = req.query.txtcity;

    let query = "SELECT Donor.demail,medicines.medicine,medicines.quantity,medicines.doexp FROM Donor INNER JOIN medicines ON Donor.demail = medicines.emailid WHERE Donor.dDistrict=?"; mysqlCon.query(query, [city], function (err, rows) {

        if (err) {
            resp.status(500).send(err.message);
            return;
        }
        resp.send(rows);
    })
})



//========================DONOR=======================================



app.post("/SignupDon", async function (req, resp) {

    console.log("form acessed", req.body.dEmail);

    let DonEmail = req.body.dEmail;
    let DonName = req.body.dName;
    let DonCon = req.body.dCon ? parseInt(req.body.dCon, 10) : null;
    let DonAdh = req.body.dAdh;
    let DonAdd = req.body.dAdd;
    let DonPin = req.body.dPin;
    let DonAr = req.body.dAr;
    let DonDis = req.body.dDis;
    let DonFrom = req.body.dFrom;
    let DonTo = req.body.dTo;
    mysqlCon.query("insert into Donor values(?,?,?,?,?,?,?,?,?,?)", [DonEmail, DonName, DonCon, DonAdh, DonAdd, DonPin, DonAr, DonDis, DonFrom, DonTo],
        function (err) {
            if (err == null)
                resp.send("Record Saved Successfullyy");
            else
                resp.send(err.message);
        });

});

app.post("/fetchDonRecord", (req, resp) => {
    let emailid = req.body.emailidDon;
    mysqlCon.query("select * from Donor where demail=?", [emailid], function (err, table) {
        if (err == null) {
            console.log(table)
            if (table.length == 1)
                resp.send(table[0]);
            else
                resp.send("Invalid Id");
        }
        else
            resp.send(err.message);
    })
})

app.post("/DonUpdate", async function (req, resp) {

    console.log("updation");

    let DonEmail = req.body.dEmail;
    let DonName = req.body.dName;
    let DonCon = req.body.dCon;
    let DonAdh = req.body.dAdh;
    let DonAdd = req.body.dAdd;
    let DonPin = req.body.dPin;
    let DonAr = req.body.dAr;
    let DonDis = req.body.dDis;
    let DonFrom = req.body.dFrom;
    let DonTo = req.body.dTo;

    mysqlCon.query("update Donor set dName=?,dContact=?,dAdhaar=?,dAddress=?,dPin=?,dArea=?,dDistrict=?,dFrom=?,dTo=? WHERE demail = ?", [DonName, DonCon, DonAdh, DonAdd, DonPin, DonAr, DonDis, DonFrom, DonTo, DonEmail], function (err) {
        if (err == null)
            resp.send("Record Updated Successfully");
        else
            resp.send(err.message);

    })
})

//=======================Avail_Medicine=====================================

app.post("/AvailMedicine", async function (req, resp) {

    console.log("form acessed", req.body.mEmail);

    let MedEmail = req.body.mEmail;
    let MedName = req.body.mName;
    let MedCom = req.body.mCom;
    let MedPow = req.body.mPow;
    let MedQty = req.body.mQty;
    let MedPack = req.body.mPack;
    let MedExp = req.body.mExp;

    let myUrl = "nopic.jpg";

    if (req.files != null) {
        let filename = req.files.mImage.name;
        let fullPath = __dirname + "/uploads/" + filename;
        await req.files.mImage.mv(fullPath);

        //uploading on cloud
        await cloudinary.uploader.upload(fullPath).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
            console.log("Pic Uploaded Successssfullyy :" + myUrl);
        });

    }
    else
        console.log("NO pic");

    mysqlCon.query("insert into medicines values(null,?,?,?,?,?,?,?,?)", [MedEmail, MedName, MedPow, MedCom, MedQty, MedPack, MedExp, myUrl],
        function (err) {
            if (err == null)
                resp.send("Record Saved Successfullyy");
            else
                resp.send(err.message);
        });

});



//====================Avail_Equipments===================================



app.post("/AvailEquipment", async function (req, resp) {

    console.log("form acessed", req.body.eEmail);

    let EqpEmail = req.body.eEmail;
    let EqpCat = req.body.eCat;

    let myUrl = "nopic.jpg";

    if (req.files != null) {
        let filename = req.files.eImage.name;
        let fullPath = __dirname + "/uploads/" + filename;
        await req.files.eImage.mv(fullPath);

        //uploading on cloud
        await cloudinary.uploader.upload(fullPath).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrl);
            console.log("Pic Uploaded Successssfullyy :" + myUrl);
        });

    }
    else
        console.log("NO pic");

    mysqlCon.query("insert into equipments values(null,?,?,?)", [EqpEmail, EqpCat, myUrl],
        function (err) {
            if (err == null)
                resp.send("Record Saved Successfullyy");
            else
                resp.send(err.message);
        });

});

//==================med-manager============================

app.get("/doShowAllmed", function (req, resp) {
    mysqlCon.query("Select * from medicines", function (err, result) {
        if (err == null) {
            resp.json(result);
        }
        else
            resp.send(err.message);

    })
})

app.get("/doDeletemed", function (req, resp) {

    mysqlCon.query("delete from medicines where rid = ? AND emailid=?", [req.query.id, req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.affectedRows == 1) {
                resp.send("Deleted Successfullyy");
            }
            else
                resp.send("Invalid Email id");

        }
        else
            resp.send(err.message);
    })
})

//==================equipment-manager============================

app.get("/doShowAllequip", function (req, resp) {
    mysqlCon.query("Select * from equipments", function (err, result) {
        if (err == null) {
            resp.json(result);
        }
        else
            resp.send(err.message);

    })
})

app.get("/doDeleteequip", function (req, resp) {

    mysqlCon.query("delete from equipments where rid = ? AND emailid=?", [req.query.id, req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.affectedRows == 1) {
                resp.send("Deleted Successfullyy");
            }
            else
                resp.send("Invalid Email id");

        }
        else
            resp.send(err.message);
    })
})


//=======================Needy===========================================

//=======================needy-register==========================

const { GoogleGenerativeAI } = require("@google/generative-ai");//================GEN AI==================

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API);
console.log(genAI)

const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

async function HelperFront(fimgurl) {
    const myprompt = "Read the text on this picture, extract name, gender, and dob(Format dob as YYYY-MM-DD). Give output STRICTLY in JSON format { \"name\":\"\", \"gender\":\"\", \"dob\":\"\"}. Do not give output as a string.";
    const imageRespF = await fetch(fimgurl)
        .then((response) => response.arrayBuffer());

    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageRespF).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())

    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData

}

async function HelperRear(rimgurl) {
    const myprompt = "Read the text on this picture, extract address. Give output STRICTLY in JSON format { \"address\":\"\"}. Do not give output as a string.";
    const imageRespR = await fetch(rimgurl)
        .then((response) => response.arrayBuffer());

    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageRespR).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())

    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData

}

app.post("/ai-read-pic", async function (req, resp) {
    let Fresult, Rresult;
    let msg = "File not Uploaded";
    let myUrlF = "nopic.jpg";
    let myUrlR = "nopic.jpg";
    if (req.files != null) {
        let ffile = req.files.fImage.name;
        let rfile = req.files.rImage.name;
        let fPath = __dirname + "/uploads/" + ffile;
        let rPath = __dirname + "/uploads/" + rfile;
        await req.files.fImage.mv(fPath);
        await req.files.rImage.mv(rPath);
        msg = "Uploaded Successfully";

        await cloudinary.uploader.upload(fPath).then(async function (fpicUrl) {
            myUrlF = fpicUrl.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrlF);
            Fresult = await HelperFront(myUrlF);

        });

        await cloudinary.uploader.upload(rPath).then(async function (rpicUrl) {
            myUrlR = rpicUrl.url;   //will give u the url of ur pic on cloudinary server
            console.log("************")
            console.log(myUrlR);
            Rresult = await HelperRear(myUrlR);

        });

        const finalResult = {
            name: Fresult.name || "",
            gender: Fresult.gender || "",
            dob: Fresult.dob || "",
            address: Rresult.address || "",
            frontUrl: myUrlF,
            rearUrl: myUrlR,
        };

        console.log("form acessed", req.body.nEmail);

        let Email = req.body.nEmail;
        let Mob = req.body.nMob;

        mysqlCon.query("insert into needy values(?,?,?,?,?,?)", [Email, Mob, finalResult.name, finalResult.gender, finalResult.dob, finalResult.address],
            function (err) {
                if (err == null) {
                    resp.send("Record Saved Successfullyy");
                    //resp.status(200).json(finalResult);
                }
                else
                    resp.send(err.message);
            });
    }
    else {
        console.error(err);
        resp.status(500).json({ error: err.message });
    }

})



//================================ADMIN PAGE==============================

//==========================users-master=====================


app.get("/doShowAllusers", function (req, resp) {
    mysqlCon.query("Select * from users", function (err, result) {
        if (err == null) {
            resp.send(result);
        }
        else
            resp.send(err.message);

    })
})

app.get("/doDeleteusers", function (req, resp) {
    //col name ifrom table
    mysqlCon.query("delete from users where emailid=?", [req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.affectedRows == 1) {
                resp.send("Deleted Successfullyy");
            }
            else
                resp.send("Invalid Email id");

        }
        else
            resp.send(err.message);
    })
})

app.get("/doBlockusers", function (req, resp) {

    mysqlCon.query("update users set status='0' where emailid=?", [req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.affectedRows == 1)
                resp.send("Blocked Successfullyy");
            else
                resp.send("Invalid Email id");

        }
        else
            resp.send(err.message);
    })
})

app.get("/doResumeusers", function (req, resp) {

    mysqlCon.query("update users set status='1' where emailid=?", [req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.affectedRows == 1)
                resp.send("Resumed Successfullyy");
            else
                resp.send("Invalid Email id");

        }
        else
            resp.send(err.message);
    })
})



//======================ngos-control===========================


app.get("/doShowAllngo", function (req, resp) {
    mysqlCon.query("Select * from Ngo", function (err, result) {
        if (err == null) {
            resp.json(result);
        }
        else
            resp.send(err.message);

    })
})



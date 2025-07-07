import { Button, message } from "antd"
import { AcceptReq, AcceptableEnum, DcEmailModel, DcIdReq, StatusEnum } from "libs/shared-models"
import { DcService, EmailService } from "libs/shared-services"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import image from "../../../../ui/src/assets/EIG1.gif"
import moment from "moment"

export interface DcMailProps {
    dcId: number
}

export const DcMail = (props: DcMailProps) => {
    const [data, setData] = useState<any>([])
    const service = new DcService();
    const { id } = useParams();
    const mailService = new EmailService()
    console.log(id, '---out side')

    useEffect(() => {
        if (id) {
            console.log(id, '--inside use effect')
            getDc(id);
        }
    }, [id])

    const getDc = (val) => {
        const req = new DcIdReq(Number(val))
        console.log(req, '-----------req');
        service.getDcDetailsById(req).then(res => {
            console.log(res.data[0], '--reesponse')
            if (res.status) {
                setData(res.data)
                acceptDc(res.data[0])
            }
        })
    }



    const authdata = JSON.parse(localStorage.getItem('authUser'))
const unitEmailMap = {
    "BPML1 Plant": ["sorowar.sm@bgc-bd.com", "dipok.datta@bgc-bd.com"],
    "BMPIL": ["abm.easin@bgc-bd.com", "aftab.uddin@bgc-bd.com"],
    "BPML3 Plant": ["abul.hasan@bgc-bd.com", "khaled-hossain@bgc-bd.com"],
    "BRMCIL-P-Block Plant": ["golam.rabbani92@bgc-bd.com", "shariful.islam84@bgc-bd.com"],
    "BRMCIL-Hasnabad Plant": ["golam.rabbani92@bgc-bd.com", "ashraful.islam04@bgc-bd.com"],
    "BRMCIL-Kanchan Plant": ["golam.rabbani92@bgc-bd.com", "harun.rashid60@bgc-bd.com"],
    "BRMCIL-Vulta Plant": ["golam.rabbani92@bgc-bd.com", "sajib.ghosh@bgc-bd.com"],
    "BPML2 Plant": ["s.malik@bgc-bd.com", "monjur.hossan@bgc-bd.com"],
    "BMTL": ["khayrul.islam@bgc-bd.com", "admin.rezaul@bgc-bd.com"],
    "BG AIRWAYS": ["mustafiz@bgc-bd.com", "moynul.islam@bgc-bd.com"],
    "TSLL": ["mahbubul.alam@bgc-bd.com", "md.nazmul@bgc-bd.com"],
    "TSL-Head office": ["uzzal.mollah@toggi.services", "neshar@toggi.services"],
    "BICL Madanganj": ["mdlutfor.rahman@bgc-bd.com", "arif.islam@bgc-bd.com"],
    "MCMPCL & BICL Mongla": ["jyoti69@bgc-bd.com", "ahammad.ullah@bgc-bd.com"],
    "BIHQ": ["imran.ferdous@bgc-bd.com", "arif.ullah@bgc-bd.com"],
    "SBGIT":["mehedi.masud@bgc-bd.com", "arif.ullah@bgc-bd.com"]
};


    const acceptDc = (data) => {
        console.log(data, '---accept dc')
        let dto = new AcceptReq();
        if (data.status === "1ST LEVEL APPROVAL PENDING") {
            //     dto = {
            //         isAssignable: AcceptableEnum.NO,
            //         acceptedUser: data.assign_by,
            //         dcId: Number(id),
            //         status: StatusEnum.HR_APPROVAL
            //     } as AcceptReq;
            // }
            // else if (data.status === "HR APPROVAL") {
            dto = {
                isAssignable: AcceptableEnum.YES,
                acceptedUser: data.assign_by,
                dcId: Number(id),
                status: StatusEnum.SECOND_LEVEL_APPROVAL_PENDING
            } as AcceptReq;
        } else {
            dto = {
                isAccepted:AcceptableEnum.YES,
                isAssignable: AcceptableEnum.YES,
                acceptedUser: data.assign_by,
                dcId: Number(id),
                status: StatusEnum.SENT_FOR_SECURITY_CHECK
            } as AcceptReq;
        }
        console.log(dto);
        const currentDate = new Date();
        const approvedDate = moment(currentDate).format('YYYY-MM-DD')
        service.acceptDc(dto).then(res => {
            if (res.status) {
                message.success('User Accept Successfully');
               let emailRecipients;
            if (data.status === '1ST LEVEL APPROVAL PENDING') {
                const unit = authdata?.user?.unit; // Extracting the unit from authdata
                emailRecipients = unitEmailMap[unit] || [];
                console.log(`Sending emails to: ${emailRecipients.join(", ")}`);
            } else {
                emailRecipients = [data.createdUserMail];
            }

            emailRecipients.forEach(email => {
                sendDcMailForGatePass(email, data.dcNumber, approvedDate, data.assignBy, data.fromUnit, data.toAddresserName, data.dcId, data.itemCode, data.itemName, data.description, data.uom, data.qty, data.itemType, data.poNumber);
            });
            } else {
                // message.error(res.internalMessage);
            }
        }).catch(err => {
            message.error(err.message);
        });
    };


    async function sendDcMailForGatePass(email, dcNumber, approvedDate, approvedBy, fromUnit, toUnit, dcId, itemCode, itemName, description, uom, qty, itemType, poNumber) {
        const dcDetails = new DcEmailModel();
        // dcDetails.to = form.getFieldValue('emailId');
        dcDetails.to = email;

        // dcDetails.to = 'kushal.siddegowda@shahi.co.in';
        dcDetails.html = `
        <html>
        <head>
          <meta charset="UTF-8" />
          <style>
            #acceptDcLink {
                  display: inline-block;
                  padding: 10px 20px;
                  background-color: #28a745;
                  color: #fff;
                  text-decoration: none;
                  border-radius: 5px;
                  margin-top: 10px;
                  transition: background-color 0.3s ease, color 0.3s ease;
                  cursor: pointer;
              }
      
              #acceptDcLink.accepted {
                  background-color: #6c757d;
                  cursor: not-allowed;
              }
      
              #acceptDcLink:hover {
                  background-color: #218838;
                  color: #fff;
              }
          </style>
        </head>
        <body>
          <p>Dear User,</p>
          <p>Please find the Approved ✅ Gate Pass details below:</p>
          <p>DC NO: ${dcNumber}</p>
          <p>
            Some items moved from Address: ${fromUnit} to
            Address: ${toUnit}
          </p>
            <p>Approved By: ${approvedBy}</p>
            <p>Approved Date: ${approvedDate}</p>
             <h3>Item Details:</h3>
     <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%; max-width: 800px; font-family: Arial, sans-serif;">
  <thead style="background-color: #f2f2f2;">
    <tr>
      
      <th>Item Code</th>
      <th>Item Name</th>
      <th>Item Type</th>
      <th>Description</th>
      <th>UOM</th>
      <th>Qty</th>
      <th>Reference Number (PO / SO)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      
      <td>${itemCode}</td>
      <td>${itemName}</td>
      <td>${itemType}</td>
      <td>${description}</td>
      <td>${uom}</td>
      <td>${qty}</td>
      <td>${poNumber || 'N/A'}</td>
    </tr>
  </tbody>
</table>

          <p>Please click the link below for details:</p>
      
          <a
            href="https://gatepermit.bgc-bd.com/#/dc-email-detail-view/${dcId}"
            style="
              display: inline-block;
              padding: 10px 20px;
              background-color: #007bff;
              color: #fff;
              text-decoration: none;
              border-radius: 5px;
            "
            >View Details of GatePass</a
          >
             <a
          href="https://gatepermit.bgc-bd.com/#/dc-email/${dcId}"
          style="
            display: inline-block;
            padding: 10px 20px;
            background-color: #108f1a;
            color: #fff;
            text-decoration: none;
            border-radius: 5px;
          "
          >Accept Gate Pass</a
        >
        <a
          href="https://gatepermit.bgc-bd.com/#/dc-reject-mail/${dcId}"
          style="
            display: inline-block;
            padding: 10px 20px;
            background-color: #ff001e;
            color: #fff;
            text-decoration: none;
            border-radius: 5px;
          "
          >Reject Gate Pass</a
        >
        </body>
      </html>
      `
        dcDetails.subject = "Gate Pass : " + dcNumber
        const res = await mailService.sendDcMail(dcDetails)
        console.log(res)
        if (res.status == 201) {
            if (res.data.status) {
                message.success("Mail sent successfully")
            } else {
                message.error("Error while sending mail ")
            }
        } else {
            message.success("Mail sent successfully")
        }
    }
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
            <div style={{ width: '100%', }}>
                <h1 style={{
                    textAlign: 'center',
                    fontSize: '2em', // Adjust font size
                    color: '#4CAF50', // Adjust text color
                    fontFamily: 'Arial, sans-serif', // Specify a font family
                    fontWeight: 'bold', // Specify font weight
                    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)', // Add a subtle text shadow
                    // Add more styles as needed
                }}>
                    GATE PASS "{data[0]?.dcNumber}" APPROVED, THANK YOU
                </h1>
                <img
                    src={image}
                    alt="EIG1.gif"
                    style={{ width: '100%', height: 'auto' }}
                />
            </div>
        </div>
    )
}
export default DcMail
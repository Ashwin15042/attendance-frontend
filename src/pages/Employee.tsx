import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Grid, Alert, AlertTitle } from "@mui/material";
import { useAttendance } from "../components/Context/AttendanceContext";
import FileUpload from "../components/common/fileUpload";
import EmployeeList from "../components/Employee/Employeelist";
import { useAuth0 } from "@auth0/auth0-react";
import axios from "axios";
import { verifyAuth0Token } from "../api";

export default function Employees() {
  const navigate = useNavigate();
  const { getAccessTokenSilently, getIdTokenClaims } = useAuth0();
  const { attendanceData, groupedData } = useAttendance();

  const stats = React.useMemo(() => {
    const employees = Object.values(groupedData);
    return {
      totalEmployees: employees.length,
      totalRecords: attendanceData.length,
    };
  }, [groupedData, attendanceData]);

  const handleEmployeeSelect = (empCode: string) => {
    navigate(`/employees/${empCode}`);
  };

  useEffect(() => {
    const fetchTokens = async () => {
      try {
        const accessToken = await getAccessTokenSilently({
          audience: "https://dev-poqy4spjbjwnqvdy.us.auth0.com/api/v2/", 
        });

        console.log("Access Token:", accessToken);

        const claims = await getIdTokenClaims();

        const userEmail = claims?.email;
        console.log("User Email:", userEmail);

        const res = await verifyAuth0Token(accessToken);
        console.log("Backend Response:", res.data);

        if (res.data.auth_token) {
          localStorage.setItem("authToken", res.data.auth_token);
          console.log(" Django token saved:", res.data.auth_token);
        } else {
          console.warn(" No auth_token returned from backend.");
        }
      } catch (err) {
        console.error("Error fetching tokens or verifying user:", err);
      }
    };

    fetchTokens();
  }, [getAccessTokenSilently, getIdTokenClaims]);

  if (stats.totalEmployees === 0) {
    return (
      <Box>
        <FileUpload />
        <Alert severity="info" sx={{ mt: 2 }}>
          <AlertTitle>No Data Available</AlertTitle>
          Please upload an Excel file to view employee details and attendance
          records.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <EmployeeList onEmployeeSelect={handleEmployeeSelect} />
        </Grid>
      </Grid>
    </Box>
  );
}

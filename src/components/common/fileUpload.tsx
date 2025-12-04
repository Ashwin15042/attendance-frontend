import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
  AlertTitle,
} from "@mui/material";
import * as XLSX from "xlsx";
import { useAttendance } from "../Context/AttendanceContext";

const UploadIcon = () => <span style={{ fontSize: "20px" }}></span>;

export default function FileUpload() {
  const { isLoading, error, fileName, setAttendanceData, dispatch } =
    useAttendance();

  const handleExcelUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: "" });
    dispatch({ type: "SET_FILE_NAME", payload: file.name });

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length < 2) {
        throw new Error(
          "Excel file must contain at least a header row and one data row"
        );
      }

      const headers = jsonData[0];
      const records = jsonData
        .slice(1)
        .map((row) => {
          const record = {};
          headers.forEach((header, index) => {
            const key = header
              .toString()
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "");
            switch (key) {
              case "empcode":
              case "employeecode":
              case "ecode":
              case "code":
                record.empCode = row[index]?.toString() || "";
                break;
              case "employeename":
              case "name":
              case "ename":
                record.employeeName = row[index]?.toString() || "";
                break;
              case "attdate":
              case "date":
              case "attendancedate":
              case "attd":
                record.attDate = row[index]?.toString() || "";
                break;
              case "intime":
              case "checkin":
              case "timein":
              case "in":
                record.inTime = row[index]?.toString() || "";
                break;
              case "outtime":
              case "checkout":
              case "timeout":
              case "out":
                record.outTime = row[index]?.toString() || "";
                break;
              case "shift":
              case "shifttype":
                record.shift = row[index]?.toString() || "";
                break;
              case "shiftintime":
              case "shiftin":
                record.shiftInTime = row[index]?.toString() || "";
                break;
              case "shiftouttime":
              case "shiftout":
                record.shiftOutTime = row[index]?.toString() || "";
                break;
              case "workdur":
              case "workduration":
              case "workhours":
                record.workDur = row[index]?.toString() || "";
                break;
              case "ot":
              case "overtime":
                record.ot = row[index]?.toString() || "";
                break;
              case "totdur":
              case "totalduration":
              case "total":
                record.totDur = row[index]?.toString() || "";
                break;
              case "lateby":
              case "late":
              case "lateness":
                record.lateBy = row[index]?.toString() || "";
                break;
              case "earlygoingby":
              case "earlyleaving":
              case "early":
                record.earlyGoingBy = row[index]?.toString() || "";
                break;
              case "status":
              case "attendancestatus":
                record.status = row[index]?.toString() || "";
                break;
              default:
                break;
            }
          });
          return record;
        })
        .filter((record) => record.empCode && record.employeeName);

      if (records.length === 0) {
        throw new Error(
          "No valid records found. Please check your Excel file format and ensure it contains employee data."
        );
      }

      setAttendanceData(records);
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        payload: `Error processing Excel file: ${err.message}`,
      });
      console.error("Excel parsing error:", err);
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  return (
    <Card sx={{ mb: 3, border: "1px solid #DFE1E6", borderRadius: "8px" }}>
      <CardHeader
        title="Import Excel File"
        subheader="Upload your attendance Excel file to begin comprehensive analysis and reporting"
      />
      <CardContent>
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleExcelUpload}
          style={{ display: "none" }}
          id="excel-upload"
          disabled={isLoading}
        />
        <label htmlFor="excel-upload">
          <Button
            variant="contained"
            component="span"
            startIcon={
              isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <UploadIcon />
              )
            }
            disabled={isLoading}
            sx={{
              textTransform: "none",
              fontWeight: 500,
              borderRadius: "6px",
              px: 3,
              py: 1.5,
            }}
          >
            {isLoading ? "Processing..." : "Choose Excel File"}
          </Button>
        </label>

        {fileName && !isLoading && (
          <Typography variant="body2" sx={{ mt: 2, color: "#5E6C84" }}>
            Selected file: {fileName}
          </Typography>
        )}

        <Typography
          variant="caption"
          sx={{ display: "block", mt: 1, color: "#5E6C84" }}
        ></Typography>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            <AlertTitle>Import Error</AlertTitle>
            {error}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

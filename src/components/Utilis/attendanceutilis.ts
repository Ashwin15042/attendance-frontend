export const timeToMinutes = (timeStr) => {
  if (!timeStr || timeStr === "00:00" || timeStr.trim() === "") return 0;
  const parts = timeStr.split(":").slice(0, 2);
  if (parts.length !== 2) return 0;
  const [hours, minutes] = parts.map(Number);
  return (isNaN(hours) ? 0 : hours) * 60 + (isNaN(minutes) ? 0 : minutes);
};

export const minutesToTime = (minutes) => {
  if (!minutes || minutes <= 0) return "00:00";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}`;
};

export const normalizeStatus = (status) => {
  const statusLower = status.toLowerCase().trim();

  if (statusLower.includes("present") && statusLower.includes("½")) {
    return statusLower.includes("weeklyoff")
      ? "WeeklyOff ½Present"
      : "½Present";
  }
  if (statusLower.includes("present")) {
    return statusLower.includes("weeklyoff") ? "WeeklyOff Present" : "Present";
  }
  if (statusLower === "absent") {
    return "Absent";
  }
  if (statusLower === "weeklyoff") {
    return "WeeklyOff";
  }
  return status;
};

export const calculateWorkDuration = (
  inTime,
  outTime,
  shiftInTime = "09:00",
  shiftOutTime = "19:00"
) => {
  if (!inTime || !outTime) {
    return {
      calculatedOutTime: outTime || "",
      workDuration: "00:00",
      calculatedLateBy: "00:00",
    };
  }

  const shiftStartMinutes = timeToMinutes(shiftInTime);
  const shiftEndMinutes = timeToMinutes(shiftOutTime);

  let inMinutes = timeToMinutes(inTime);
  let outMinutes = timeToMinutes(outTime);

  const lateMinutes = Math.max(0, inMinutes - shiftStartMinutes);
  const calculatedLateBy = minutesToTime(lateMinutes);

  inMinutes = Math.max(inMinutes, shiftStartMinutes);
  outMinutes = Math.min(outMinutes, shiftEndMinutes);

  let workMinutes = Math.max(0, outMinutes - inMinutes);

  const calculatedOutTime = minutesToTime(outMinutes);
  const workDuration = minutesToTime(workMinutes);

  return { calculatedOutTime, workDuration, calculatedLateBy };
};

export const getExtraAndPendingHours = (
  duration,
  status,
  inTime,
  outTime,
  shiftInTime = "09:00",
  shiftOutTime = "19:00"
) => {
  const standardMinutes = 8 * 60;

  const parseToMinutes = (timeStr) => {
    if (!timeStr || timeStr.trim() === "" || timeStr === "00:00") return 0;
    const parts = timeStr.split(":").slice(0, 2);
    if (parts.length !== 2) return 0;
    const [h, m] = parts.map(Number);
    return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
  };

  const formatMinutes = (mins) => {
    const hours = Math.floor(Math.abs(mins) / 60)
      .toString()
      .padStart(2, "0");
    const minutes = (Math.abs(mins) % 60).toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  if (status === "Absent") {
    return {
      extraHours: "00:00",
      pendingHours: "00:00",
    };
  }

  if (!inTime || !outTime || inTime.trim() === "" || outTime.trim() === "") {
    return {
      extraHours: "00:00",
      pendingHours: status.includes("WeeklyOff")
        ? "00:00"
        : formatMinutes(standardMinutes),
    };
  }

  let workedMinutes = parseToMinutes(duration);

  if (workedMinutes === 0 && inTime && outTime) {
    const shiftStartMinutes = parseToMinutes(shiftInTime);
    const shiftEndMinutes = parseToMinutes(shiftOutTime);
    let inMinutes = parseToMinutes(inTime);
    let outMinutes = parseToMinutes(outTime);
    inMinutes = Math.max(inMinutes, shiftStartMinutes);
    outMinutes = Math.min(outMinutes, shiftEndMinutes);
    workedMinutes = Math.max(0, outMinutes - inMinutes);
  }

  if (status.includes("½Present") || status.includes("½")) {
    const halfDayStandard = 4 * 60;
    const extra = Math.max(0, workedMinutes - halfDayStandard);
    const pending = Math.max(0, halfDayStandard - workedMinutes);
    return {
      extraHours: formatMinutes(extra),
      pendingHours: formatMinutes(
        pending + (standardMinutes - halfDayStandard)
      ),
    };
  }

  const extraMinutes = Math.max(0, workedMinutes - standardMinutes);
  const pendingMinutes = Math.max(0, standardMinutes - workedMinutes);

  return {
    extraHours: formatMinutes(extraMinutes),
    pendingHours: formatMinutes(pendingMinutes),
  };
};

export const processAttendanceData = (data) => {
  return data
    .map((record) => {
      const { calculatedOutTime, workDuration, calculatedLateBy } =
        calculateWorkDuration(
          record.inTime,
          record.outTime,
          record.shiftInTime || "09:00",
          record.shiftOutTime || "19:00"
        );

      const normalizedStatus = normalizeStatus(record.status);

      return {
        ...record,
        calculatedOutTime,
        calculatedWorkDur: workDuration,
        totDur: workDuration,
        normalizedStatus,
        empCode: record.empCode?.toString().trim() || "",
        employeeName: record.employeeName?.toString().trim() || "",
        attDate: record.attDate?.toString().trim() || "",
        inTime: record.inTime?.toString().trim() || "",
        outTime: record.outTime?.toString().trim() || "",
        lateBy: calculatedLateBy,
        earlyGoingBy: record.earlyGoingBy?.toString().trim() || "00:00",
      };
    })
    .filter((record) => record.empCode && record.employeeName);
};

export const groupDataByEmployee = (data) => {
  const grouped = {};

  data.forEach((record) => {
    if (!grouped[record.empCode]) {
      grouped[record.empCode] = {
        employeeName: record.employeeName,
        records: [],
        summary: {
          empCode: record.empCode,
          employeeName: record.employeeName,
          totalDays: 0,
          presentDays: 0,
          absentDays: 0,
          weeklyOffs: 0,
          halfDays: 0,
          totalWorkHours: 0,
          avgWorkHours: 0,
          totalLateMinutes: 0,
          avgLateMinutes: 0,
          totalExtraMinutes: 0,
          totalPendingMinutes: 0,
          totalExtraHours: "00:00",
          totalPendingHours: "00:00",
          attendanceRate: 0,
        },
      };
    }
    grouped[record.empCode].records.push(record);
  });

  Object.keys(grouped).forEach((empCode) => {
    const employee = grouped[empCode];
    const records = employee.records;

    employee.summary.totalDays = records.length;
    employee.summary.presentDays = records.filter(
      (r) =>
        r.normalizedStatus === "Present" ||
        r.normalizedStatus === "WeeklyOff Present"
    ).length;
    employee.summary.absentDays = records.filter(
      (r) => r.normalizedStatus === "Absent"
    ).length;
    employee.summary.weeklyOffs = records.filter(
      (r) => r.normalizedStatus === "WeeklyOff"
    ).length;
    employee.summary.halfDays = records.filter((r) =>
      r.normalizedStatus?.includes("½Present")
    ).length;

    const totalMinutes = records.reduce((sum, record) => {
      return (
        sum +
        timeToMinutes(record.calculatedWorkDur || record.workDur || "00:00")
      );
    }, 0);

    const totalLateMinutes = records.reduce((sum, record) => {
      return sum + timeToMinutes(record.lateBy || "00:00");
    }, 0);

    let totalExtraMinutes = 0;
    let totalPendingMinutes = 0;

    records.forEach((record) => {
      const { extraHours, pendingHours } = getExtraAndPendingHours(
        record.calculatedWorkDur || record.workDur || record.totDur || "00:00",
        record.normalizedStatus,
        record.inTime || "",
        record.outTime || "",
        record.shiftInTime || "09:00",
        record.shiftOutTime || "19:00"
      );

      totalExtraMinutes += timeToMinutes(extraHours);
      totalPendingMinutes += timeToMinutes(pendingHours);
    });

    const presentRecords = records.filter(
      (r) =>
        r.normalizedStatus === "Present" ||
        r.normalizedStatus === "WeeklyOff Present"
    );

    employee.summary.totalWorkHours =
      Math.round((totalMinutes / 60) * 100) / 100;
    employee.summary.avgWorkHours =
      presentRecords.length > 0
        ? Math.round((totalMinutes / 60 / presentRecords.length) * 100) / 100
        : 0;
    employee.summary.totalLateMinutes = Math.round(totalLateMinutes);
    employee.summary.avgLateMinutes =
      presentRecords.length > 0
        ? Math.round((totalLateMinutes / presentRecords.length) * 100) / 100
        : 0;
    employee.summary.totalExtraMinutes = totalExtraMinutes;
    employee.summary.totalPendingMinutes = totalPendingMinutes;
    employee.summary.totalExtraHours = minutesToTime(totalExtraMinutes);
    employee.summary.totalPendingHours = minutesToTime(totalPendingMinutes);
    employee.summary.attendanceRate = Math.round(
      (employee.summary.presentDays / employee.summary.totalDays) * 100
    );
  });

  return grouped;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  try {
    const [day, month, year] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
};

export const formatToHHMM = (hours) => {
  const totalMinutes = Math.round(hours * 60);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

export const formatHoursMinutes = (hours) => {
  const totalMinutes = Math.round(hours * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${hh}h ${mm}m`;
};

export const getWorkingDaysInMonth = (year, month) => {
  let workingDays = 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workingDays++;
    }
  }
  return workingDays;
};

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
} from "react";
import {
  processAttendanceData,
  groupDataByEmployee,
} from "./../Utilis/attendanceutilis";

const AttendanceContext = createContext();

const initialState = {
  attendanceData: [],
  groupedData: {},
  selectedEmployee: "",
  isLoading: false,
  error: "",
  fileName: "",
  searchTerm: "",
  statusFilter: "all",
  page: 0,
  rowsPerPage: 10,
  sortBy: "name",
  sortOrder: "asc",
  activeTab: 0,
};

function attendanceReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_FILE_NAME":
      return { ...state, fileName: action.payload };
    case "SET_ATTENDANCE_DATA":
      return {
        ...state,
        attendanceData: action.payload.attendanceData,
        groupedData: action.payload.groupedData,
      };
    case "SET_SELECTED_EMPLOYEE":
      return { ...state, selectedEmployee: action.payload };
    case "SET_SEARCH_TERM":
      return { ...state, searchTerm: action.payload, page: 0 };
    case "SET_STATUS_FILTER":
      return { ...state, statusFilter: action.payload, page: 0 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "SET_ROWS_PER_PAGE":
      return { ...state, rowsPerPage: action.payload, page: 0 };
    case "SET_SORT":
      return {
        ...state,
        sortBy: action.payload.sortBy,
        sortOrder: action.payload.sortOrder,
      };
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };
    case "CLEAR_DATA":
      return {
        ...state,
        attendanceData: [],
        groupedData: {},
        selectedEmployee: "",
        error: "",
        fileName: "",
        searchTerm: "",
        statusFilter: "all",
        page: 0,
      };
    default:
      return state;
  }
}

export function AttendanceProvider({ children }) {
  const [state, dispatch] = useReducer(attendanceReducer, initialState);

  const setAttendanceData = useCallback((records) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const processedData = processAttendanceData(records);
      const grouped = groupDataByEmployee(processedData);
      dispatch({
        type: "SET_ATTENDANCE_DATA",
        payload: {
          attendanceData: processedData,
          groupedData: grouped,
        },
      });
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: error.message });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const value = {
    ...state,
    dispatch,
    setAttendanceData,
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error("useAttendance must be used within an AttendanceProvider");
  }
  return context;
}

import API from "./api";

export const getEmployees = async (page = 1, search = "", status = "", department = "", office = "") => {
    const res = await API.get("/employees", {
        params: {
            page,
            search,
            status,
            department,
            office,
        },
    });

    return res.data;
};

// Board of Directors in the order the public website shows them:
// display order first, and the Chairman first on a tie
export const getBoardMembers = async () => {
    const res = await API.get("/employees", { params: { limit: 1000 } });
    const isChairman = (e) => /^chairman/i.test(e.designation || "");

    return res.data.employees
        .filter((e) => /director|chairman/i.test(e.designation || ""))
        .sort(
            (a, b) =>
                (a.order || 0) - (b.order || 0) ||
                isChairman(b) - isChairman(a)
        );
};

export const reorderEmployees = async (ids) => {
    const res = await API.put("/employees/reorder", { ids });
    return res.data;
};

export const getEmployee = async (id) => {
    const res = await API.get(`/employees/${id}`);
    return res.data;
};

export const createEmployee = async (data) => {
    const res = await API.post("/employees", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return res.data;
};

export const updateEmployee = async (id, data) => {
    const res = await API.put(`/employees/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return res.data;
};

export const deleteEmployee = async (id) => {
    const res = await API.delete(`/employees/${id}`);
    return res.data;
};
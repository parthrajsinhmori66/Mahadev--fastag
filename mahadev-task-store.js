
/* MAHADEV ENTERPRISE
   Common Task Storage Library
   Version 2.1
*/

(function () {
  "use strict";

  const MAIN_KEY = "mahadev_tasks_v2";

  const OLD_KEYS = [
    "mahadev_tasks_v1",
    "mahadevTasks",
    "mahadev_chief_tasks_v1"
  ];

  function read(key) {
    try {
      const value = JSON.parse(
        localStorage.getItem(key) || "[]"
      );
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.warn("Storage read error:", key, error);
      return [];
    }
  }

  function normalize(task, index) {
    task = task || {};

    return {
      ...task,
      id: String(task.id || task.taskId || "MH-OLD-" + index),
      title: task.title || task.name || task.taskName ||
        task.task || task.task_title || "Untitled Task",
      description: task.description || task.details ||
        task.instructions || "",
      department: task.department || "Operations",
      agent: task.agent || task.assignedTo ||
        task.assignedAgent || "",
      priority: task.priority || "Normal",
      deadline: task.deadline || "",
      approval: task.approval || task.approvalRequired ||
        task.ceoApproval || "No",
      createdBy: task.createdBy || task.created_by || "",
      status: task.status || "Pending",
      report: task.report || task.notes || "",
      createdAt: task.createdAt || task.created_at || ""
    };
  }

  function load() {
    let all = read(MAIN_KEY);

    OLD_KEYS.forEach(function (key) {
      all = all.concat(read(key));
    });

    const seen = new Set();

    return all
      .map(function (task, index) {
        return normalize(task, index);
      })
      .filter(function (task) {
        if (seen.has(task.id)) return false;
        seen.add(task.id);
        return true;
      });
  }

  function saveAll(tasks) {
    if (!Array.isArray(tasks)) return false;

    try {
      const clean = tasks.map(function (task, index) {
        return normalize(task, index);
      });

      localStorage.setItem(MAIN_KEY, JSON.stringify(clean));
      return true;
    } catch (error) {
      console.error("Storage save error:", error);
      return false;
    }
  }

  function upsert(task) {
    if (!task) return false;

    const tasks = load();
    const item = normalize(task, tasks.length);
    const index = tasks.findIndex(function (t) {
      return t.id === item.id;
    });

    if (index >= 0) {
      tasks[index] = { ...tasks[index], ...item };
    } else {
      tasks.unshift(item);
    }

    return saveAll(tasks);
  }

  function update(id, patch) {
    const tasks = load();
    const index = tasks.findIndex(function (task) {
      return task.id === String(id);
    });

    if (index < 0) return false;

    tasks[index] = {
      ...tasks[index],
      ...patch,
      id: tasks[index].id
    };

    return saveAll(tasks);
  }

  function remove(id) {
    const tasks = load().filter(function (task) {
      return task.id !== String(id);
    });

    return saveAll(tasks);
  }

  function summary() {
    const tasks = load();

    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === "Pending").length,
      completed: tasks.filter(t => t.status === "Completed").length,
      blocked: tasks.filter(t => t.status === "Blocked").length,
      tasks: tasks
    };
  }

  window.MahadevTaskStore = {
    load: load,
    saveAll: saveAll,
    upsert: upsert,
    update: update,
    remove: remove,
    summary: summary
  };

  console.log("MAHADEV Task Store Ready");
})();

export default function ApplicationForm({ item, onSave, onCancel }) {
  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const saved = await onSave(Object.fromEntries(new FormData(form)));
    if (saved) form.reset();
  }

  return (
    <form onSubmit={submit}>
      <input name="company" placeholder="Company" defaultValue={item?.company} required />
      <input name="role" placeholder="Role" defaultValue={item?.role} required />
      <select name="status" defaultValue={item?.status || "Applied"}>
        {["Applied", "Interview", "Offer", "Rejected"].map((s) => <option key={s}>{s}</option>)}
      </select>
      <label>
        Follow-up date
        <input name="followUpDate" type="date" defaultValue={item?.followUpDate?.slice(0, 10)} />
      </label>
      <textarea name="notes" placeholder="Notes" maxLength="500" defaultValue={item?.notes} />
      <button>{item ? "Update" : "Add"}</button>
      {item && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
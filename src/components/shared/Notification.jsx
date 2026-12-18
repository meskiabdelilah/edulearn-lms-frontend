import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { dismissNotification, selectNotification } from "../../features/ui/uiSlice";

export default function Notification() {
  const notification = useSelector(selectNotification);
  const dispatch = useDispatch();
  if (!notification) return null;

  return (
    <div className="notification">
      <span role="status">{notification}</span>
      <button type="button" className="ghost icon-button" aria-label="Dismiss" onClick={() => dispatch(dismissNotification())}>
        <X size={18} />
      </button>
    </div>
  );
}

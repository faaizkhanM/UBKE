import "./OrganizationHierarchy.css";

export default function ChairmanSection({ section, employee }) {
  if (section?.visible === false) return null;

  // Until the section is saved in the admin portal, use the employee record
  const saved = section?.saved;
  const name = saved ? section.name : employee?.fullName;
  const title = (saved ? section.title : employee?.designation) || "Chairman";
  const message = saved ? section.message : employee?.message;
  const image = section?.image?.url || employee?.profileImage;

  if (!name) return null;

  return (
    <div className="md-section chairman-section">
      <div className="leadership-label">
        <span className="gold-line"></span>
        <h3>{section?.heading || "Chairman's Section"}</h3>
      </div>

      <div className={`md-profile-card${message ? "" : " no-message"}`}>
        <div className="md-profile">
          {image && (
            <div className="md-image-wrapper">
              <img src={image} alt={name} />
            </div>
          )}

          <div className="md-profile-info">
            <span className="role-label">{title}</span>
            <h3>{name}</h3>
          </div>
        </div>

        {message && (
          <div className="md-message">
            <div className="message-header">
              <span className="quote-mark">“</span>

              <div>
                <span className="role-label">MESSAGE FROM</span>
                <h4>{name}</h4>
              </div>
            </div>

            <p>{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}

import { Person } from "../models/Person";
import { Leaderboard } from "../models/Leaderboard";
import "../styles/PersonTable.css";

interface PersonTableProps {
  people: Person[];
  leaderboards: Leaderboard[];
  onEdit: (person: Person) => void;
  onDelete: (id: string) => void;
}

const PersonTable: React.FC<PersonTableProps> = ({
  people,
  leaderboards,
  onEdit,
  onDelete,
}) => {
  const getCurrentSemesterLeaderboard = (personId: string) =>
    leaderboards
      .filter((item) => item.personId === personId)
      .sort((a, b) => b.semester.localeCompare(a.semester))[0];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (people.length === 0) {
    return (
      <div className="empty-state">
        <p>No people found. Add someone to get started!</p>
      </div>
    );
  }

  return (
    <div className="person-table-container">
      <table className="person-table">
        <thead>
          <tr>
            <th>Color</th>
            <th>Name</th>
            <th>Date of Birth</th>
            <th>Housemate</th>
            <th>Sleeping Misses</th>
            <th>Class Misses</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => {
            const currentLeaderboard = getCurrentSemesterLeaderboard(person.id);
            return (
              <tr key={person.id}>
                <td className="color-cell">
                  <div
                    className="color-indicator"
                    style={{ backgroundColor: person.color || "#667eea" }}
                    title={person.color || "No color"}
                  />
                </td>
                <td className="name-cell">{person.name}</td>
                <td>{formatDate(person.dateOfBirth)}</td>
                <td className="housemate-cell">
                  <span
                    className={`badge ${person.isHousemate ? "badge-yes" : "badge-no"}`}
                  >
                    {person.isHousemate ? "✓ Yes" : "✗ No"}
                  </span>
                </td>
                <td className="misses-cell">
                  <span className="badge badge-warning">
                    {currentLeaderboard?.sleepingMisses.length || 0}
                  </span>
                </td>
                <td className="misses-cell">
                  <span className="badge badge-danger">
                    {currentLeaderboard?.classMisses.length || 0}
                  </span>
                </td>
                <td className="actions-cell">
                  <button
                    onClick={() => onEdit(person)}
                    className="edit-btn"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDelete(person.id)}
                    className="delete-btn"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PersonTable;

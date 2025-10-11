document.getElementById('assignButton').addEventListener('click', assignToGroup);

// Define the 8 groups
const groups = ['Group 1', 'Group 2', 'Group 3', 'Group 4', 'Group 5', 'Group 6', 'Group 7', 'Group 8'];

function assignToGroup() {
    let userGroup = localStorage.getItem('userGroup');
    const resultDiv = document.getElementById('result');

    if (userGroup) {
        // User already has a group assigned
        showResult(`You are already in: <span style="color: blue;">${userGroup}</span>`, resultDiv);
    } else {
        // Assign a new group
        userGroup = getRandomGroup();
        localStorage.setItem('userGroup', userGroup);
        showResult(`Your assigned group is: <span style="color: green;">${userGroup}</span>`, resultDiv);
    }
}

function getRandomGroup() {
    // Get group counts from storage or initialize
    let groupCounts = JSON.parse(localStorage.getItem('groupCounts')) || {};
    groups.forEach(group => {
        if (!groupCounts[group]) {
            groupCounts[group] = 0;
        }
    });

    // Find the group(s) with the minimum number of members
    const minCount = Math.min(...Object.values(groupCounts));
    const availableGroups = groups.filter(group => groupCounts[group] === minCount);

    // Randomly select one from the least full groups
    const randomIndex = Math.floor(Math.random() * availableGroups.length);
    const selectedGroup = availableGroups[randomIndex];

    // Update the count in storage
    groupCounts[selectedGroup]++;
    localStorage.setItem('groupCounts', JSON.stringify(groupCounts));

    return selectedGroup;
}

function showResult(message, element) {
    element.innerHTML = message;
    element.style.display = 'block';
}
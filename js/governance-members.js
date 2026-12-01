/* The published governance registry is the source of the website's team profiles. */
(async function () {
  const core = document.getElementById('core-team-members');
  const industry = document.getElementById('tsc-participants');
  if (!core || !industry) return;
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  try {
    const response = await fetch('/governance/members.json');
    if (!response.ok) throw new Error('Registry unavailable');
    const registry = await response.json();
    core.replaceChildren(); industry.replaceChildren();
    for (const member of registry.members) {
      if (['removed', 'resigned', 'inactive'].includes(member.status)) continue;
      const destinations = [];
      if (member.roles.includes('core_team')) destinations.push(core);
      if (member.roles.includes('existing_industry_advisor') || member.roles.includes('tsc_member')) destinations.push(industry);
      if (!destinations.length) continue;
      const card = element('div', '', 'team-iteam');
      if (member.photo && member.photo.startsWith('https://')) {
        const image = element('img'); image.src = member.photo; image.alt = member.name; image.loading = 'lazy'; card.append(image);
      }
      const paragraph = element('p'); paragraph.append(element('strong', member.name), document.createElement('br'), document.createTextNode(member.title || member.description || ''));
      if (member.organization && !(member.title || '').includes(member.organization)) {
        paragraph.append(document.createElement('br'), document.createTextNode(member.organization));
      }
      card.append(paragraph);
      if (member.profile && member.profile.startsWith('https://')) {
        const wrapper = element('div', '', 'icon-linkedin'); const link = element('a');
        link.href = member.profile; link.setAttribute('aria-label', member.name + ' professional profile');
        const icon = element('img'); icon.src = 'images/linkedin.png'; icon.alt = ''; link.append(icon); wrapper.append(link); card.append(wrapper);
      }
      for (const destination of destinations) destination.append(card.cloneNode(true));
    }
  } catch (error) {
    for (const container of [core, industry]) {
      container.replaceChildren();
      const text = element('p', 'Profiles are temporarily unavailable. ');
      const link = element('a', 'View the governance registry'); link.href = 'https://opendataproducts.org/governance/tsc/'; text.append(link); container.append(text);
    }
  }
})();
